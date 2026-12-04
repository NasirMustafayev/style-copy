"""Shared paths and helpers. Everything the skill installs lives in ~/.style-copy."""
import json, os, shutil, subprocess, sys
from pathlib import Path

HOME = Path(os.environ.get("STYLE_COPY_HOME", Path.home() / ".style-copy"))
VENV = HOME / "venv"
MODELS = HOME / "models"
REMOTION = HOME / "remotion"
SKILL = Path(__file__).resolve().parent.parent
VENV_PY = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def nvidia():
    if not shutil.which("nvidia-smi"):
        return False
    return subprocess.run(["nvidia-smi"], capture_output=True).returncode == 0


def node_ok():
    """Is there a Node with npm new enough for HyperFrames (22.19+) on PATH?"""
    node = shutil.which("node")
    if not (node and shutil.which("npm")):
        return False
    r = subprocess.run([node, "--version"], capture_output=True, text=True)
    try:
        return tuple(int(x) for x in r.stdout.strip().lstrip("v").split(".")[:2]) >= (22, 19)
    except ValueError:
        return False


def node_shims(wheel):
    """The npm and npx files inside the Node wheel do not run as shipped; write launchers that do."""
    node = wheel / "node.exe" if os.name == "nt" else wheel / "bin" / "node"
    shims = HOME / "shims"
    shims.mkdir(parents=True, exist_ok=True)
    for tool in ("npm", "npx"):
        cli = wheel / "lib" / "node_modules" / "npm" / "bin" / f"{tool}-cli.js"
        n, c = (os.path.relpath(x, shims) for x in (node, cli))  # relative: safe with any user name
        if os.name == "nt":
            file, text = shims / f"{tool}.cmd", f'@"%~dp0{n}" "%~dp0{c}" %*\n'
        else:
            file, text = shims / tool, f'#!/bin/sh\nd=$(dirname "$0")\nexec "$d/{n}" "$d/{c}" "$@"\n'
        file.write_text(text)
        file.chmod(0o755)
    return [shims, node.parent]


def node_deps_ok():
    """Are all packages this version of the skill needs installed? (An older install may lack new ones.)"""
    wanted = json.loads((SKILL / "templates" / "remotion" / "package.json").read_text())["dependencies"]
    return all((REMOTION / "node_modules" / name / "package.json").exists() for name in wanted)


def use_tools():
    """Fall back to the copies of Node and FFmpeg installed inside the skill's own environment."""
    if not node_ok():
        wheels = [d for pattern in ("lib/python*/site-packages/nodejs_wheel", "Lib/site-packages/nodejs_wheel")
                  for d in VENV.glob(pattern) if d.is_dir()]
        if wheels:
            dirs = [*node_shims(wheels[0]), VENV_PY.parent]
            os.environ["PATH"] = os.pathsep.join(map(str, [*dirs, os.environ.get("PATH", "")]))
    if not (shutil.which("ffmpeg") and shutil.which("ffprobe")):
        try:
            import static_ffmpeg  # only importable inside the skill's environment
        except ImportError:
            return
        static_ffmpeg.add_paths()  # downloads the binaries the first time


use_tools()


def run(args, **kw):
    return subprocess.run([str(a) for a in args], check=True, **kw)


def need(tool):
    path = shutil.which(tool)
    if not path:
        sys.exit(f"{tool} not found. Run scripts/bootstrap with --yes to install it.")
    return path
