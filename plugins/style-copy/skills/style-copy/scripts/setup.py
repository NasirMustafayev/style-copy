#!/usr/bin/env python3
"""One-time install of everything style-copy needs on Windows, macOS or Linux.

  python setup.py            show what would be installed
  python setup.py --yes      install
  python setup.py --upgrade  install and upgrade Python packages
  python setup.py --check    report what is ready
"""
import argparse, platform, shutil, subprocess, sys, venv
from pathlib import Path
sys.path.insert(0, __file__.rsplit("setup.py", 1)[0] or ".")
from common import HOME, VENV, VENV_PY, MODELS, REMOTION, SKILL, node_deps_ok, node_ok, nvidia, run

RVM_URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"
RVM = MODELS / "rvm_mobilenetv3_fp32.onnx"
OS = platform.system()
RUN = SKILL / "scripts" / "run.py"

ap = argparse.ArgumentParser()
for f in ("--yes", "--upgrade", "--check"):
    ap.add_argument(f, action="store_true")
a = ap.parse_args()

gpu = nvidia()
if gpu:
    ort = "onnxruntime-gpu[cuda,cudnn]"
elif OS == "Windows":
    ort = "onnxruntime-directml"  # AMD / Intel GPUs
else:
    ort = "onnxruntime"
packages = ["certifi", "yt-dlp", "numpy", "pillow", "faster-whisper", ort]
if gpu:
    packages += ["nvidia-cublas-cu12", "nvidia-cudnn-cu12==9.*"]
# FFmpeg and Node: use the computer's own if present, otherwise private copies (no admin password needed)
need_ffmpeg = not (shutil.which("ffmpeg") and shutil.which("ffprobe"))
need_node = not node_ok()
if need_ffmpeg:
    packages.append("static-ffmpeg")
if need_node:
    packages.append("nodejs-wheel-binaries")

if a.check:
    if VENV_PY.exists() and Path(sys.prefix).resolve() != VENV.resolve():
        sys.exit(subprocess.run([str(VENV_PY), __file__, "--check"]).returncode)
    for t in ("ffmpeg", "ffprobe", "node", "npm"):
        found = node_ok() if t in ("node", "npm") else shutil.which(t)
        print(f"{t:10} {'ok' if found else 'MISSING'}")
    print(f"python env {'ok' if VENV_PY.exists() else 'MISSING'}")
    print(f"matting    {'ok' if RVM.exists() else 'MISSING'}")
    print(f"remotion   {'ok' if node_deps_ok() else 'MISSING'}")
    if VENV_PY.exists():
        run([VENV_PY, "-c", "import onnxruntime as o; print('onnx providers', o.get_available_providers())"])
    print("NVIDIA GPU", "yes" if gpu else "no")
    sys.exit()

if sys.version_info < (3, 10):
    sys.exit("Python 3.10 or newer is required.")
print(f"System: {OS}, NVIDIA GPU: {'yes' if gpu else 'no'}, Python {platform.python_version()}")
print("FFmpeg:", "private copy will be downloaded" if need_ffmpeg else "already installed")
print("Node.js:", "private copy will be downloaded" if need_node else "already installed")
print(f"Python packages (private environment in {VENV}):", ", ".join(packages))
print("Models: Robust Video Matting from its official GitHub release (GPL-3.0, ~15 MB);")
print("        Whisper large-v3-turbo downloads on first transcription (~1.6 GB)")
print(f"Node packages: Remotion, its render browser and HyperFrames in {REMOTION} (see THIRD_PARTY.md for licenses)")
if not (a.yes or a.upgrade):
    sys.exit("\nNothing installed. Run again with --yes to install.")

HOME.mkdir(parents=True, exist_ok=True)
# create the private environment, or rebuild it if the Python it was made from is gone
if not (VENV_PY.exists() and subprocess.run([str(VENV_PY), "-c", ""], capture_output=True).returncode == 0):
    venv.create(VENV, clear=True, with_pip=True)
run([VENV_PY, "-m", "pip", "install", *(["--upgrade"] if a.upgrade else []), *packages])

MODELS.mkdir(exist_ok=True)
if not RVM.exists():
    part = RVM.with_suffix(".part")
    # the private environment with certifi: some Python installs ship without root certificates
    run([VENV_PY, "-c", "import sys, ssl, shutil, certifi, urllib.request as u\n"
         "c = ssl.create_default_context()\nc.load_verify_locations(certifi.where())\n"
         "with u.urlopen(sys.argv[1], context=c) as r, open(sys.argv[2], 'wb') as f: shutil.copyfileobj(r, f)",
         RVM_URL, part])
    part.replace(RVM)

shutil.copytree(SKILL / "templates" / "remotion", REMOTION, dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("node_modules"))
run([VENV_PY, RUN, "ffmpeg", "-hide_banner", "-loglevel", "error", "-version"], stdout=subprocess.DEVNULL)
run([VENV_PY, RUN, "npm", "install"], cwd=REMOTION)
run([VENV_PY, RUN, "npx", "--no-install", "--package=@remotion/cli@4.0.370", "remotion", "browser", "ensure"], cwd=REMOTION)  # render browser, fetched now
print("\nSetup finished. Verify by running scripts/bootstrap with --check")
