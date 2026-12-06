#!/usr/bin/env python3
"""Render a video's own Remotion edit with the bundled effects library.
  python render.py <project> init [--faceless]       copy the starter edit into <project>/work/src
  python render.py <project> still <frame> <out.png>
  python render.py <project> video <out.mp4>
<project> is style-copy/<name>: sources in work/src, media in work/public.
"""
import hashlib, json, re, shutil, sys, tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import REMOTION, SKILL, need, node_deps_ok, run


def stage(project):
    """Copy the sources next to the installed Remotion so imports resolve."""
    src = project / "work" / "src"
    if not (src / "index.tsx").exists():
        sys.exit(f"{src}/index.tsx missing: run render.py <project> init")
    if not node_deps_ok():
        sys.exit("Remotion is not installed: run scripts/bootstrap with --yes")
    slug = re.sub(r"[^A-Za-z0-9]+", "-", project.name).strip("-") or "video"
    slug += "-" + hashlib.sha1(str(project).encode()).hexdigest()[:6]
    for source, target in ((SKILL / "templates" / "remotion" / "src" / "fx", REMOTION / "src" / "fx"),
                           (src, REMOTION / "src" / "projects" / slug)):
        shutil.rmtree(target, ignore_errors=True)
        shutil.copytree(source, target)
    return f"src/projects/{slug}/index.tsx"


def remotion(project, command, out, extra=(), props=None):
    entry = stage(project)
    out = Path(out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        args = [need("npx"), "--no-install", "--package=@remotion/cli@4.0.370", "remotion", command, entry, "Reel", out,
                f"--public-dir={project / 'work' / 'public'}", "--log=error", "--timeout=180000", *extra]
        if props:  # a file avoids shell quoting differences on Windows
            f = Path(tmp) / "props.json"
            f.write_text(json.dumps(props))
            args.append(f"--props={f}")
        run(args, cwd=REMOTION)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    project, action, rest = Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3:]
    if action == "init":
        target = project / "work" / "src"
        if target.exists():
            sys.exit(f"{target} already exists")
        faceless = "--faceless" in rest
        shutil.copytree(SKILL / "templates" / ("reel-faceless" if faceless else "reel"), target)
        if not faceless:
            (target / "head.json").write_text("[[540,500,360]]")
        (project / "work" / "public").mkdir(parents=True, exist_ok=True)
        (project / "analysis").mkdir(exist_ok=True)
        print(target)
    elif action == "still" and len(rest) == 2:
        remotion(project, "still", rest[1], [f"--frame={int(rest[0])}"])
        print(rest[1])
    elif action == "video" and len(rest) == 1:
        remotion(project, "render", rest[0], ["--crf=18"])
        print(rest[0])
    else:
        sys.exit(__doc__)
