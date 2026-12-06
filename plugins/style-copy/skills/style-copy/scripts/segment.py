#!/usr/bin/env python3
"""Cut the person out of a video (Robust Video Matting, ONNX). Replaces Apple Vision.
Output: transparent .webm (VP9 alpha) for text-behind-person and cutout effects.
  python segment.py input_sdr.mp4 person.webm
Runs on CUDA, DirectML or CPU, whichever onnxruntime offers. CoreML is left out on purpose: it
broke the masks (holes in faces, whole heads missing), while the CPU gives clean ones.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from common import MODELS, need, run

if len(sys.argv) != 3:
    sys.exit(__doc__)
src, dst = sys.argv[1:]
Path(dst).resolve().parent.mkdir(parents=True, exist_ok=True)
need("ffmpeg")
import onnxruntime as ort

if hasattr(ort, "preload_dlls"):
    try:
        ort.preload_dlls()
    except Exception as e:
        print("could not preload CUDA libraries:", e)
model = MODELS / "rvm_mobilenetv3_fp32.onnx"
if not model.exists():
    sys.exit("matting model missing: run scripts/bootstrap with --yes")
order = ["CUDAExecutionProvider", "DmlExecutionProvider", "CPUExecutionProvider"]
sess = ort.InferenceSession(str(model), providers=[p for p in order if p in ort.get_available_providers()])

s = json.loads(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                    "stream=width,height,avg_frame_rate:stream_side_data=rotation", "-of", "json", src],
                   capture_output=True).stdout)["streams"][0]
w, h = s["width"], s["height"]
if any(abs(int(d.get("rotation", 0))) % 180 == 90 for d in s.get("side_data_list", [])):
    w, h = h, w
fps = s["avg_frame_rate"]
reader = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={fps}", "-f", "rawvideo",
                           "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
writer = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{w}x{h}",
                           "-r", fps, "-i", "-", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0",
                           "-crf", "24", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1",
                           "-auto-alt-ref", "0", dst], stdin=subprocess.PIPE)
def main_body(al):
    """drop leftovers that are not attached to the person (found on a coarse copy of the mask)"""
    small = al[::8, ::8] > 60
    seed = np.zeros_like(small)
    seed[small.shape[0] * 2 // 3:, small.shape[1] // 4: -(small.shape[1] // 4)] = True
    seed &= small
    if not seed.any():
        return al
    while True:
        grown = seed.copy()
        grown[1:] |= seed[:-1]
        grown[:-1] |= seed[1:]
        grown[:, 1:] |= seed[:, :-1]
        grown[:, :-1] |= seed[:, 1:]
        grown &= small
        if (grown == seed).all():
            break
        seed = grown
    keep = np.pad(seed, 1)
    keep = keep[1:-1, 1:-1] | keep[:-2, 1:-1] | keep[2:, 1:-1] | keep[1:-1, :-2] | keep[1:-1, 2:]
    keep = np.repeat(np.repeat(keep, 8, 0), 8, 1)[:al.shape[0], :al.shape[1]]
    return al * keep


# the model remembers earlier frames: forget them where clips.py joined another clip, or the new one gets holes
joins = Path(src).resolve().parent.parent / "clips.json"
rate = float(fps.split("/")[0]) / float((fps.split("/") + ["1"])[1])
cuts = {round(c["start"] * rate) for c in json.loads(joins.read_text(encoding="utf-8"))} if joins.exists() else set()
blank = [np.zeros((1, 1, 1, 1), np.float32)] * 4
rec = blank
ratio = np.array([min(1.0, 768 / max(w, h))], np.float32)  # 0.4 for 1080x1920: far fewer wall patches than 0.27
count = 0
while len(buf := reader.stdout.read(w * h * 3)) == w * h * 3:
    rgb = np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    x = rgb.transpose(2, 0, 1)[None].astype(np.float32) / 255
    if count in cuts:
        rec = blank
    _, alpha, *rec = sess.run(None, {"src": x, "r1i": rec[0], "r2i": rec[1], "r3i": rec[2], "r4i": rec[3],
                                     "downsample_ratio": ratio})
    al = (np.clip((alpha[0, 0] - 0.25) / 0.65, 0, 1) * 255).astype(np.uint8)  # drops faint background haze
    writer.stdin.write(np.dstack([rgb, main_body(al)]).tobytes())
    count += 1
writer.stdin.close()
if writer.wait() or reader.wait() or not count:
    sys.exit("segmentation failed")
print(f"{dst} | {count} frames | {sess.get_providers()[0]}")
