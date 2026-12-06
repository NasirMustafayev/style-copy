#!/usr/bin/env python3
"""Frame-by-frame study sheet: consecutive frames of a stretch of video, each labelled with its time.
Use it on every section of the reference to measure camera moves, transition length and letter timing.
  python frames.py <video> <start s> <end s> <out.jpg> [fps=15] [columns=8]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from common import need, run

if len(sys.argv) < 5:
    sys.exit(__doc__)
video, a, b, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), Path(sys.argv[4])
fps = float(sys.argv[5]) if len(sys.argv) > 5 else 15
cols = int(sys.argv[6]) if len(sys.argv) > 6 else 8
need("ffmpeg")
probe = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0",
             video], capture_output=True, text=True).stdout.strip().split(",")
vw, vh = int(probe[0]), int(probe[1])
tw = 240 if vh > vw else 320
th = round(tw * vh / vw / 2) * 2
# round=up: slot i shows the frame at i / fps, as labelled (the default showed one up to half a step later)
raw = run(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", video, "-vf", f"fps={fps}:round=up,scale={tw}:{th}",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, th, tw, 3)
if not len(frames):
    sys.exit("no frames in that range")
rows = -(-len(frames) // cols)
sheet = Image.new("RGB", (cols * tw, rows * (th + 16)), "black")
d = ImageDraw.Draw(sheet)
for i, fr in enumerate(frames):
    x, y = (i % cols) * tw, (i // cols) * (th + 16)
    sheet.paste(Image.fromarray(fr), (x, y + 16))
    d.text((x + 3, y + 2), f"{a + i / fps:.2f}s", fill="yellow")
out.parent.mkdir(parents=True, exist_ok=True)
sheet.save(out, quality=85)
print(f"{out} | {len(frames)} frames at {fps:g} fps")
