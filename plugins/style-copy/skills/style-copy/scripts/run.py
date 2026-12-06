#!/usr/bin/env python3
"""Run any command with the skill's tools on PATH:  <venv python> run.py ffmpeg -i ...
"python" means the skill's own Python."""
import shutil, subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # also works with python -I
import common  # noqa: E402,F401  (sets up PATH)

if len(sys.argv) < 2:
    sys.exit(__doc__)
exe = sys.executable if sys.argv[1] == "python" else shutil.which(sys.argv[1])
if not exe:
    sys.exit(f"{sys.argv[1]} not found. Run scripts/bootstrap with --yes to install it.")
sys.exit(subprocess.run([exe, *sys.argv[2:]]).returncode)
