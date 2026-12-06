#!/usr/bin/env python3
"""Optional AI voice enhancer (Resemble Enhance, runs on this computer; nothing is uploaded).

  python enhance.py --check              is it installed?
  python enhance.py --install            show what would be downloaded (about 1.5 GB on disk)
  python enhance.py --install --yes      install
  python enhance.py <audio or video> <out.wav> [--tau 0.4] [--lambd 0.1]

It rebuilds a fuller, studio-like voice (phone and voice-memo files gain the missing top end). The
output has the same length as the input, so a video's sound stays in sync. It is generative: it can
alter a word or sound artificial, so compare by transcript and let the user compare by ear. Gentler:
--tau 0.2 --lambd 0. Noisy recording: --lambd 0.9. Slow on a processor (about 4x the audio's length).
"""
import argparse, hashlib, os, shutil, subprocess, sys, tempfile, types
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
HOME = Path(os.environ.get("STYLE_COPY_HOME", Path.home() / ".style-copy"))
ENH = HOME / "enhance"
ENH_PY = ENH / "venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
MODEL = ENH / "model" / "enhancer_stage2"
BASE = "https://huggingface.co/ResembleAI/resemble-enhance/resolve/main/enhancer_stage2/"
FILES = {  # file: sha256 of the version this was tested with
    "hparams.yaml": "80c3f15bc5a5b2cacf2c698699a0f6599d62911c0d53e1d6dee895c0d7cbaeac",
    "ds/G/latest": "37a8eec1ce19687d132fe29051dca629d164e2c4958ba141d5f4133a33f0688f",
    "ds/G/default/mp_rank_00_model_states.pt": "f9d035f318de3e6d919bc70cf7ad7d32b4fe92ec5cbe0b30029a27f5db07d9d6",
}
PACKAGES = ["torch==2.1.1", "torchaudio==2.1.1", "torchvision==0.16.1", "numpy==1.26.2", "scipy==1.11.4",
            "librosa==0.10.1", "omegaconf==2.3.0", "soundfile==0.12.1", "tqdm==4.66.1", "resampy==0.4.2",
            "matplotlib==3.8.1", "pandas==2.1.3", "ptflops==0.7.1.2", "rich==13.7.0", "tabulate==0.8.10",
            "celluloid==0.2.0", "setuptools<70"]


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while block := f.read(1 << 20):
            h.update(block)
    return h.hexdigest()


def ready():
    return ENH_PY.exists() and (ENH / "ok").exists() and all((MODEL / f).exists() for f in FILES)


def install(yes):
    print(f"AI voice enhancer into {ENH} (about 1.5 GB on disk):")
    print("  Python 3.11 (private copy, through uv from pypi.org)")
    print("  resemble-enhance 0.0.1 (MIT) with PyTorch 2.1.1 and audio libraries, from pypi.org")
    print("  model enhancer_stage2, 713 MB, from huggingface.co/ResembleAI/resemble-enhance (MIT)")
    if not yes:
        sys.exit("\nNothing installed. Run again with --install --yes.")
    from common import VENV_PY, run
    if not VENV_PY.exists():
        sys.exit("run the skill setup first (scripts/bootstrap with --yes)")
    run([VENV_PY, "-m", "pip", "install", "-q", "uv", "certifi"])
    # only what uv needs to run; never hand the installer the user's whole environment
    tmp = tempfile.gettempdir()
    env = {"PATH": os.environ.get("PATH", ""), "HOME": str(Path.home()), "USERPROFILE": str(Path.home()),
           "SYSTEMROOT": os.environ.get("SYSTEMROOT", ""), "TEMP": tmp, "TMP": tmp, "TMPDIR": tmp}
    env = {k: v for k, v in env.items() if v}
    env.update(UV_PYTHON_INSTALL_DIR=str(HOME / "python"), UV_PYTHON_INSTALL_BIN="0",
               UV_PYTHON_INSTALL_REGISTRY="0", UV_NO_CONFIG="1", UV_PYTHON_PREFERENCE="managed")
    uv = [VENV_PY, "-m", "uv"]
    if not (ENH_PY.exists() and subprocess.run([str(ENH_PY), "-c", ""], capture_output=True).returncode == 0):
        run([*uv, "venv", "--clear", "--python", "3.11", ENH / "venv"], env=env)
    pip = [*uv, "pip", "install", "--python", ENH_PY]
    cpu = []
    if sys.platform.startswith("linux"):  # the default Linux PyTorch pulls several GB of GPU libraries
        cpu = ["--extra-index-url", "https://download.pytorch.org/whl/cpu", "--index-strategy", "unsafe-best-match"]
        PACKAGES[:3] = ["torch==2.1.1+cpu", "torchaudio==2.1.1+cpu", "torchvision==0.16.1+cpu"]
    run([*pip, *cpu, *PACKAGES], env=env)
    run([*pip, "--no-deps", "resemble-enhance==0.0.1"], env=env)  # its own list pins training-only tools
    for name, want in FILES.items():
        dst = MODEL / name
        if dst.exists() and sha(dst) == want:
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        part = dst.with_name(dst.name + ".part")
        run([VENV_PY, "-c", "import sys, ssl, shutil, certifi, urllib.request as u\n"
             "c = ssl.create_default_context()\nc.load_verify_locations(certifi.where())\n"
             "with u.urlopen(sys.argv[1], context=c) as r, open(sys.argv[2], 'wb') as f: shutil.copyfileobj(r, f)",
             BASE + name, part])
        if sha(part) != want:
            part.unlink()
            sys.exit(f"{name}: download is damaged or the published model changed (checksum mismatch)")
        part.replace(dst)
    (ENH / "ok").write_text("installed")
    print("Enhancer ready.")


def model_run(src, dst, tau, lambd):
    """inside the enhancer's own Python"""
    import pathlib
    from unittest.mock import MagicMock

    class Stub(types.ModuleType):  # deepspeed is only needed for training and is hard to install
        def __getattr__(self, name):
            if name.startswith("__"):
                raise AttributeError(name)
            return MagicMock()

    for m in ("deepspeed", "deepspeed.accelerator", "deepspeed.runtime", "deepspeed.runtime.engine",
              "deepspeed.runtime.utils"):
        sys.modules[m] = Stub(m)
    sys.modules["deepspeed"].DeepSpeedConfig = type("DeepSpeedConfig", (), {})
    sys.modules["deepspeed.runtime.engine"].DeepSpeedEngine = type("DeepSpeedEngine", (), {})
    if os.name == "nt":  # the model's settings file stores Linux paths (unused here)
        pathlib.PosixPath = pathlib.WindowsPath
    import soundfile as sf
    import torch
    from resemble_enhance.enhancer.inference import enhance

    torch.manual_seed(0)
    x, sr = sf.read(src, dtype="float32", always_2d=True)
    y, out_sr = enhance(torch.from_numpy(x.mean(axis=1)), sr, "cpu", nfe=64, solver="midpoint",
                        lambd=lambd, tau=tau, run_dir=MODEL)
    sf.write(dst, y.cpu().numpy(), out_sr)
    print(dst, out_sr, f"{len(y) / out_sr:.2f} s")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("input", nargs="?")
    ap.add_argument("output", nargs="?")
    for f in ("--check", "--install", "--yes", "--inside"):
        ap.add_argument(f, action="store_true")
    ap.add_argument("--tau", type=float, default=0.4)
    ap.add_argument("--lambd", type=float, default=0.1)
    a = ap.parse_args()
    if a.check:
        print("enhancer", "ok" if ready() else "not installed")
    elif a.install:
        install(a.yes)
    elif not (a.input and a.output):
        sys.exit(__doc__)
    elif a.inside:
        model_run(a.input, a.output, a.tau, a.lambd)
    else:
        if not ready():
            sys.exit("the enhancer is not installed: ask the user, then run enhance.py --install --yes")
        from common import need, run
        need("ffmpeg")
        Path(a.output).resolve().parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "in.wav"
            run(["ffmpeg", "-v", "error", "-y", "-i", Path(a.input).resolve(), "-vn", "-ac", "1", "-ar", "44100", wav])
            run([ENH_PY, "-I", Path(__file__).resolve(), wav, Path(a.output).resolve(), "--inside",
                 "--tau", a.tau, "--lambd", a.lambd])
