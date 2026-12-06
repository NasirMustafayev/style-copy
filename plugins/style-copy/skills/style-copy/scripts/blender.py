#!/usr/bin/env python3
"""Find an installed Blender (optional, for 3D effects). Prints its path and version; exit 1 if none.
  python blender.py
Set BLENDER to point at a copy in an unusual place."""
import glob, os, shutil, subprocess, sys


def candidates():
    yield os.environ.get("BLENDER")
    yield shutil.which("blender")
    patterns = ["/Applications/Blender*.app/Contents/MacOS/Blender",
                os.path.expanduser("~/Applications/Blender*.app/Contents/MacOS/Blender"),
                "/snap/bin/blender"]
    for var in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"):
        if os.environ.get(var):
            patterns.append(os.path.join(os.environ[var], "Blender Foundation", "Blender*", "blender.exe"))
    for pattern in patterns:
        yield from sorted(glob.glob(pattern), reverse=True)  # newest folder name first


for path in candidates():
    if not path or not os.path.isfile(path):
        continue
    try:
        r = subprocess.run([path, "--version"], capture_output=True, text=True, timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        continue
    version = next((l for l in r.stdout.splitlines() if l.startswith("Blender ")), None)
    if r.returncode == 0 and version:
        print(path)
        print(version)
        sys.exit(0)
print("Blender not found")
sys.exit(1)
