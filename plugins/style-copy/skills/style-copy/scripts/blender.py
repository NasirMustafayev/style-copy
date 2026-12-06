#!/usr/bin/env python3
"""Find an installed Blender (optional, for 3D effects). Prints its path and version; exit 1 if none.
  python blender.py
A copy in an unusual place can be passed as the first argument."""
import glob, os, shutil, subprocess, sys


def candidates():
    yield sys.argv[1] if len(sys.argv) > 1 else None
    yield shutil.which("blender")
    patterns = ["/Applications/Blender*.app/Contents/MacOS/Blender",
                os.path.expanduser("~/Applications/Blender*.app/Contents/MacOS/Blender"),
                "/snap/bin/blender"]
    for root in ("C:/Program Files", "C:/Program Files (x86)", os.path.expanduser("~/AppData/Local")):
        patterns.append(os.path.join(root, "Blender Foundation", "Blender*", "blender.exe"))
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
