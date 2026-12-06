#!/usr/bin/env python3
"""Track the head in the cutout so graphics can follow it and text can avoid the face.
  python head.py <project>      reads work/public/person.webm, writes work/src/head.json
"""
import json, sys
from pathlib import Path
import numpy as np
from common import need, run

if len(sys.argv) != 2:
    sys.exit(__doc__)
project = Path(sys.argv[1]).resolve()
person = project / "work" / "public" / "person.webm"
if not person.exists():
    sys.exit(f"{person} missing: run segment.py first")
need("ffmpeg")
W, H = 270, 480  # a quarter of the 1080x1920 layout, cropped the same way the video is shown
raw = run(["ffmpeg", "-v", "error", "-c:v", "libvpx-vp9", "-i", person, "-vf",
           f"alphaextract,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
           "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
masks = np.frombuffer(raw, np.uint8).reshape(-1, H, W) > 128


def span(row, x):
    """the filled run of pixels in this row that is closest to column x"""
    edges = np.flatnonzero(np.diff(np.r_[False, row, False].astype(np.int8)))
    runs = list(zip(edges[::2], edges[1::2]))
    return min(runs, key=lambda r: max(r[0] - x, x - r[1], 0)) if runs else None


found, last = [], (135.0, 120.0, 90.0)
for m in masks:
    mid = m[:, 45:225]
    rows = np.flatnonzero(mid.sum(1) > 12)
    if len(rows):
        top = int(rows[0])
        x = float(np.median(np.nonzero(mid[top:top + 25])[1])) + 45
        w = 40.0
        for _ in range(3):  # widen the sampled band until it matches the head size
            band = [span(m[y], x) for y in range(min(H - 1, top + int(w * 0.3)), min(H, top + int(w * 0.75) + 2))]
            band = [r for r in band if r]
            if not band:
                break
            w = float(np.clip(np.median([r[1] - r[0] for r in band]), 24, 200))
            x = float(np.median([(r[0] + r[1]) / 2 for r in band]))
        last = (x, float(top), w)
    found.append(last)
if not found:
    sys.exit("no frames in the cutout")
pts = np.array(found)


def smooth(v, n):
    p = np.pad(v, n // 2, mode="edge")
    return np.array([np.median(p[i:i + n]) for i in range(len(v))])


pts = np.stack([smooth(pts[:, 0], 9), smooth(pts[:, 1], 9), smooth(pts[:, 2], 45)], 1) * 4
out = project / "work" / "src" / "head.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps([[round(float(v)) for v in p] for p in pts]))
print(f"{out} | {len(pts)} frames | median head x={np.median(pts[:, 0]):.0f} top={np.median(pts[:, 1]):.0f} width={np.median(pts[:, 2]):.0f}")
