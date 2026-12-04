#!/usr/bin/env python3
"""Quality gate for a draft. The video is ready only when this passes and the comparison sheets look right.
  python qa.py <project>
Needs ref/reference.mp4, analysis/report.json, analysis/plan.json, work/src and work/public.
More references: ref2/reference.mp4 with analysis/ref2/report.json (ref3, ...). A section taken from one of
them says so with "src": "ref2". "pace": "ref2" measures cut rate and movement against that one instead
of the main reference.

analysis/plan.json lists every section of the reference ("faceless": true when the video has no person):
 {"lang": "az", "faceless": false, "sections": [
   {"ref": [0, 0.5], "out": [0, 0.5], "effect": "flash intro", "status": "close"},
   {"ref": [8.2, 9.0], "effect": "drone shot", "status": "cant", "note": "needs footage the user lacks"}]}
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from common import need, run
from render import remotion

if len(sys.argv) != 2:
    sys.exit(__doc__)
project = Path(sys.argv[1]).resolve()
qa = project / "work" / "qa"
qa.mkdir(parents=True, exist_ok=True)
need("ffmpeg")
fails, notes = [], []


def load(path):
    if not path.exists():
        sys.exit(f"{path} missing")
    return json.loads(path.read_text(encoding="utf-8"))


plan = load(project / "analysis" / "plan.json")


def source(name):
    """video and analysis report of reference `name` (ref = the main one, ref2, ref3, ...)"""
    video = project / name / "reference.mp4"
    report = project / "analysis" / ("report.json" if name == "ref" else f"{name}/report.json")
    if not video.exists():
        sys.exit(f"{video} missing")
    return video, load(report)


refs = {}
for name in {"ref", plan.get("pace", "ref"), *(s.get("src", "ref") for s in plan.get("sections", []))}:
    refs[name] = source(name)
reference, ref = refs[plan.get("pace", "ref")]
sections = plan.get("sections", [])
built = [s for s in sections if s.get("status") != "cant"]

# 1. source rules
code = "\n".join(p.read_text(encoding="utf-8") for p in (project / "work" / "src").rglob("*.ts*"))
if re.search(r"""['"`>]\s*(EXAMPLE|[Ee]xample)\b|U\('example""", code):
    fails.append("work/src still contains EXAMPLE placeholder text from the starter edit")
if plan.get("lang") in ("az", "tr") and re.search(r"toUpperCase\(|textTransform|text-transform", code):
    fails.append("use upper(text, lang) from fx: toUpperCase/textTransform turn i into I instead of İ")


def rate(p, args, props=None):
    remotion(project, "render", p, ["--scale=0.25", "--crf=20", *args], props)


# 2. renders: normal, without text, and with the face marked
faceless = bool(plan.get("faceless"))
draft, plain, mask = (qa / n for n in ("draft.mp4", "notext.mp4", "facemask.mp4"))
print("rendering the draft" + ("" if faceless else " and two check passes") + "...")
rate(draft, [])
if not faceless:
    rate(plain, [], {"hideText": True})
    rate(mask, [], {"faceMask": True})
W, H = (int(x) for x in run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                             "-of", "csv=p=0", draft], capture_output=True, text=True).stdout.strip().split(",")[:2])


def frames(p):
    raw = run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
              capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16)


a = frames(draft)
b, m = (a, a) if faceless else (frames(plain), frames(mask))
n = min(len(a), len(b), len(m))
a, b, m = a[:n], b[:n], m[:n]
fps = 30.0
duration = n / fps

# 3. plan covers the whole video
spans = []
for s in sections:
    if s.get("status") == "cant":
        if not s.get("note"):
            fails.append(f"plan: '{s.get('effect')}' is marked cant without a note")
    elif not s.get("out"):
        fails.append(f"plan: '{s.get('effect')}' has no out time, so it was not built")
    else:
        spans.append(s["out"])
reached = 0.0
for x, y in sorted(spans):
    if x - reached > 1.0:
        fails.append(f"plan: nothing planned from {reached:.1f}s to {x:.1f}s")
    reached = max(reached, y)
if duration - reached > 1.0:
    fails.append(f"plan: nothing planned from {reached:.1f}s to the end ({duration:.1f}s)")
cant = len(sections) - len(built)
if sections and cant / len(sections) > 0.3:
    fails.append(f"plan: {cant} of {len(sections)} reference sections marked cant; build substitutes for them")
if not sections:
    fails.append("plan: no sections")

# 4. text on the face
if faceless:
    m = np.zeros_like(a)
face = (m[..., 1] > 110) & (m[..., 1] > m[..., 0] * 1.7) & (m[..., 1] > m[..., 2] * 1.7)
changed = np.abs(a - b).max(axis=3) > 40
area = face.sum(axis=(1, 2))
share = np.where(area > 150, (face & changed).sum(axis=(1, 2)) / np.maximum(area, 1), 0)
bad = share > 0.05
i = 0
while i < n:
    if bad[i]:
        j = i
        while j < n and bad[j]:
            j += 1
        if j - i >= 6:
            k = i + int(np.argmax(share[i:j]))
            shot = qa / f"face_{k:04d}.jpg"
            Image.fromarray(a[k].astype(np.uint8)).resize((W * 2, H * 2)).save(shot)
            fails.append(f"text covers the face {i / fps:.1f}-{j / fps:.1f}s ({share[k]:.0%} of it), see {shot}")
        i = j
    else:
        i += 1
if not faceless:
    notes.append(f"face check saw a face in {np.mean(area > 150):.0%} of frames"
                 " (full-screen graphics have none; footage scenes need their track prop)")
if not faceless and np.mean(area > 150) < 0.4:
    fails.append("face check could see a face in under 40% of frames: pass track to Footage/Person/Layered")

# 5. pacing against the reference
out_an = qa / "analysis"
subprocess.run([sys.executable, "-I", str(Path(__file__).with_name("analyze.py")), str(draft), str(out_an)], check=True,
               capture_output=True)
mine = load(out_an / "report.json")
r_rate = len(ref["cut_times_s"]) / ref["duration_s"]
m_rate = len(mine["cut_times_s"]) / mine["duration_s"]
notes.append(f"cuts per 10 s: reference {r_rate * 10:.1f}, draft {m_rate * 10:.1f}")
if len(ref["cut_times_s"]) >= 3 and m_rate < 0.5 * r_rate:
    fails.append("far fewer scene changes than the reference: build its sections as distinct shots")


def motion(frames_):
    """typical movement between frames (camera moves, animated text), ignoring cuts"""
    g = frames_.mean(axis=3)
    diff = np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))
    diff = diff[diff < np.percentile(diff, 95)] if len(diff) > 20 else diff
    return float(np.mean(diff)) if len(diff) else 0.0


raw = run(["ffmpeg", "-v", "error", "-i", reference, "-vf", f"fps=30,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
r_mot = motion(np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16))
d_mot = motion(a)
notes.append(f"movement per frame: reference {r_mot:.1f}, draft {d_mot:.1f} (camera moves, zooms, animated text)")
if d_mot < 0.5 * r_mot:
    fails.append("the draft moves much less than the reference: add its camera moves (Cam), transitions (Shots) "
                 "and letter animations (AnimText)")


# 6. side by side sheets: reference | draft
def grab(video, t):
    raw = run(["ffmpeg", "-v", "error", "-ss", f"{max(0, t):.3f}", "-i", video, "-frames:v", "1", "-vf",
               f"scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2",
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return Image.fromarray(np.frombuffer(raw, np.uint8).reshape(H, W, 3)) if len(raw) == W * H * 3 else Image.new("RGB", (W, H))


for old in qa.glob("compare_*.jpg"):
    old.unlink()
rows = [s for s in built if s.get("out") and s.get("ref")]
for page, start in enumerate(range(0, len(rows), 3), 1):
    group = rows[start:start + 3]
    im = Image.new("RGB", (6 * W + 20, len(group) * (H + 22)), "black")
    d = ImageDraw.Draw(im)
    for r, s in enumerate(group):
        y = r * (H + 22)
        src = s.get("src", "ref")
        d.text((6, y + 6), f"#{start + r + 1} {src} {s['ref']}  |  draft {s['out']}  {s.get('status')}", fill="yellow")
        for c, q in enumerate((0.2, 0.55, 0.9)):
            for side, (video, rng) in enumerate(((refs[src][0], s["ref"]), (draft, s["out"]))):
                t = rng[0] + (rng[1] - rng[0]) * q
                im.paste(grab(video, min(t, (refs[src][1]["duration_s"] if side == 0 else duration) - 0.05)),
                         (side * (3 * W + 20) + c * W, y + 22))
    im.save(qa / f"compare_{page:02d}.jpg", quality=85)

wishes = project / "analysis" / "notes.md"
if wishes.exists():
    notes.append(f"the user's own wishes are in {wishes}: check the draft against every one of them")
for line in notes:
    print("note:", line)
for line in fails:
    print("FAIL:", line)
print(f"sheets: {qa}/compare_*.jpg (left reference, right draft). Look at every one.")
print("RESULT:", "FAILED, fix and rerun" if fails else "automatic checks passed")
sys.exit(1 if fails else 0)
