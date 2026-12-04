#!/usr/bin/env python3
"""Make a constant-frame-rate SDR (BT.709) copy of any clip. Replaces macOS avconvert.

Works with every ffmpeg build: the HLG tone map is a generated 3D LUT, so zscale is not needed.
  python hdr.py input.mov output.mp4 [--fps 30]
"""
import argparse, json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from common import need, run


def hlg_lut(path, size=65):
    v = np.linspace(0, 1, size)
    b, g, r = np.meshgrid(v, v, v, indexing="ij")  # .cube order: red changes fastest
    e = np.stack([r, g, b], -1).reshape(-1, 3)
    a, bb, c = 0.17883277, 0.28466892, 0.55991073
    scene = np.where(e <= 0.5, e ** 2 / 3, (np.exp((e - c) / a) + bb) / 12)
    y = scene @ np.array([0.2627, 0.6780, 0.0593])
    display = scene * np.power(np.maximum(y, 1e-6), 0.2)[:, None]  # HLG system gamma 1.2
    white = 0.7  # exposure fitted to Apple's HLG to SDR conversion of iPhone footage
    x = display / white
    m = np.array([[1.6605, -0.5876, -0.0728], [-0.1246, 1.1329, -0.0083], [-0.0182, -0.1006, 1.1187]])
    x = np.maximum(x @ m.T, 0)
    # soft shoulder on the brightest channel keeps hue in highlights
    peak = np.maximum(x.max(axis=1), 1e-6)
    knee, top = 0.75, 1 / white
    span = top - knee
    t = np.maximum(peak - knee, 0)
    shoulder = knee + (1 - knee) * (t / (t + (1 - knee))) * ((span + (1 - knee)) / span)
    new = np.where(peak <= knee, peak, shoulder)
    out = np.clip(x * (new / peak)[:, None], 0, 1) ** (1 / 2.4)
    with open(path, "w") as f:
        f.write(f"LUT_3D_SIZE {size}\n")
        np.savetxt(f, out, fmt="%.6f")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--fps", type=float, default=30)
    a = ap.parse_args()
    need("ffmpeg")
    meta = json.loads(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                           "stream=color_transfer", "-of", "json", a.input], capture_output=True).stdout)
    transfer = meta["streams"][0].get("color_transfer")
    if transfer == "smpte2084":
        sys.exit("PQ / HDR10 clip: not covered by this converter. Export it as SDR first.")
    with tempfile.TemporaryDirectory() as tmp:
        vf, cwd = f"fps={a.fps}", None
        if transfer == "arib-std-b67":
            hlg_lut(Path(tmp) / "hlg.cube")
            cwd = tmp  # a bare file name avoids Windows drive-letter escaping inside filters
            vf += (",scale=in_color_matrix=bt2020:in_range=tv,format=gbrp16le,lut3d=hlg.cube:interp=tetrahedral,"
                   "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,"
                   "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709")
        else:
            vf += ",format=yuv420p"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(Path(a.input).resolve()), "-map", "0:v:0",
                        "-map", "0:a:0?", "-vf", vf, "-c:v", "libx264", "-crf", "15", "-g", "15",
                        "-c:a", "aac", "-b:a", "192k", str(Path(a.output).resolve())], cwd=cwd, check=True)
    print(a.output, "(HLG tone-mapped)" if transfer == "arib-std-b67" else "(already SDR)")
