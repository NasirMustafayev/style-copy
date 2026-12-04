#!/usr/bin/env python3
"""Prepare the user's own images (product photos, screenshots, logo) for the video.

  python images.py <project> <image or folder> [more ...] [--cut-plain] [--tolerance 28]

- Accepts png, jpg, webp, gif (first frame), bmp, tif and HEIC (iPhone). Phone rotation is applied,
  large pictures are shrunk to 2400 px, transparency is kept.
- Writes work/public/img_1.png ... and work/images.json: file, original name, size, transparent,
  and shape (tall / wide / square).
- --cut-plain: remove a plain, even background (white or one color) around a product, starting from
  the picture's edges. Only for plain backgrounds; check the result over a strong color.
"""
import argparse, json, shutil, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from common import need, run

KINDS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".heic", ".heif"}


def load(path, tmp):
    from PIL import Image, ImageOps
    try:
        im = Image.open(path)
        im.load()
    except Exception:
        out = Path(tmp) / (path.stem + ".png")
        if shutil.which("sips"):  # macOS reads HEIC itself
            run(["sips", "-s", "format", "png", path, "--out", out], capture_output=True)
        else:
            need("ffmpeg")
            if subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-frames:v", "1", str(out)]).returncode:
                sys.exit(f"cannot read {path.name}: ask the user to export it as JPG or PNG")
        im = Image.open(out)
        im.load()
    return ImageOps.exif_transpose(im).convert("RGBA")


def cut_plain(im, tolerance):
    """make the even background that touches the picture's edges transparent"""
    from PIL import Image, ImageFilter
    px = np.asarray(im).astype(np.int16)
    edge = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])[:, :3]
    color = np.median(edge, axis=0)
    if np.mean(np.abs(edge - color).max(axis=1) <= tolerance) < 0.7:
        return None  # the edges are not one color: not a plain background
    like = np.abs(px[..., :3] - color).max(axis=2) <= tolerance
    grown = np.zeros_like(like)
    grown[0], grown[-1], grown[:, 0], grown[:, -1] = like[0], like[-1], like[:, 0], like[:, -1]
    while True:  # spread from the edges, a whole row or column run at a time
        before = int(grown.sum())
        for axis in (0, 1):
            g, l = (grown, like) if axis else (grown.T, like.T)
            for row, ok in zip(g, l):
                if not row.any():
                    continue
                runs = np.cumsum(~ok)
                row |= ok & np.isin(runs, runs[row])
        spread = grown.copy()
        spread[1:] |= grown[:-1]
        spread[:-1] |= grown[1:]
        grown |= spread & like
        if int(grown.sum()) == before:
            break
    mask = Image.fromarray(np.where(grown, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    mask = mask.filter(ImageFilter.GaussianBlur(0.8))
    out = im.copy()
    out.putalpha(Image.fromarray(np.minimum(np.asarray(mask), px[..., 3].astype(np.uint8))))
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("images", nargs="+")
    ap.add_argument("--cut-plain", action="store_true")
    ap.add_argument("--tolerance", type=int, default=28)
    a = ap.parse_args()
    from PIL import Image
    files = []
    for arg in a.images:
        p = Path(arg).expanduser()
        if p.is_dir():
            files += sorted(f for f in p.iterdir() if f.suffix.lower() in KINDS and not f.name.startswith("."))
        elif p.is_file():
            files.append(p)
        else:
            sys.exit(f"not found: {arg}")
    if not files:
        sys.exit("no images found")
    work = Path(a.project).resolve() / "work"
    public = work / "public"
    public.mkdir(parents=True, exist_ok=True)
    listing = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, path in enumerate(files, 1):
            im = load(path, tmp)
            im.thumbnail((2400, 2400), Image.LANCZOS)
            note = ""
            if a.cut_plain:
                cut = cut_plain(im, a.tolerance)
                if cut is None:
                    note = "background is not plain: kept as it is"
                else:
                    im = cut.crop(cut.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox() or None)
            transparent = im.getchannel("A").getextrema()[0] < 250
            name = f"img_{i}.png"
            im.save(public / name)
            w, h = im.size
            shape = "tall" if h > w * 1.2 else "wide" if w > h * 1.2 else "square"
            listing.append({"file": name, "from": path.name, "width": w, "height": h,
                            "transparent": transparent, "shape": shape, **({"note": note} if note else {})})
            print(f"{name}  {w}x{h} {shape}{' transparent' if transparent else ''}  <- {path.name}  {note}")
    (work / "images.json").write_text(json.dumps(listing, indent=1, ensure_ascii=False), encoding="utf-8")
