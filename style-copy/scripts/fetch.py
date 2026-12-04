#!/usr/bin/env python3
"""Download one social video as MP4 into a new or empty folder."""
import argparse, subprocess, sys
from pathlib import Path
from urllib.parse import urlparse

HOSTS = ("instagram.com", "tiktok.com", "youtube.com", "youtu.be", "facebook.com", "fb.watch",
         "x.com", "twitter.com", "vimeo.com")

ap = argparse.ArgumentParser()
ap.add_argument("url")
ap.add_argument("outdir")
ap.add_argument("--cookies-from-browser", help="only with the user's explicit approval")
a = ap.parse_args()

u = urlparse(a.url)
host = (u.hostname or "").lower()
if u.scheme != "https" or not any(host == h or host.endswith("." + h) for h in HOSTS):
    sys.exit(f"refusing: not an https link to a supported video site ({host or a.url})")
out = Path(a.outdir).resolve()
if out.exists() and any(out.iterdir()):
    sys.exit(f"refusing: {out} is not empty")
out.mkdir(parents=True, exist_ok=True)

cmd = [sys.executable, "-m", "yt_dlp", "--ignore-config", "--js-runtimes", "node", "--no-playlist", "--max-filesize", "500M",
       "-S", "vcodec:h264,res,acodec:m4a", "--merge-output-format", "mp4", "--remux-video", "mp4",
       "--write-info-json", "-o", str(out / "reference.%(ext)s")]
if a.cookies_from_browser:
    cmd += ["--cookies-from-browser", a.cookies_from_browser]
r = subprocess.run(cmd + ["--", a.url])
video = out / "reference.mp4"
if r.returncode or not video.exists():
    sys.exit("download failed (private post, login wall or outdated yt-dlp: `rerun scripts/bootstrap with --upgrade`)")
print(video)
