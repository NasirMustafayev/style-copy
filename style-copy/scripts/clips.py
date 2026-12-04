#!/usr/bin/env python3
"""Join several of the user's clips into one work/public/user.mp4 and list where each one starts.

  python clips.py <project> <clip or folder> [<clip or folder> ...] [--size 1080x1920] [--fps 30]

- Clips are joined in the order given. A folder adds every video in it, oldest recording first.
- Trim a clip with @start-end in seconds: "IMG_1.MOV@2.5-9" (either side may be empty: "@3-" or "@-8").
- Every clip is converted like hdr.py (HLG tone map, constant frame rate), then scaled to fill
  --size (default: the first clip's shape at 1080 wide or tall) and cropped to it, so clips shot
  in other shapes still fit. Clips without sound get silence.
- Writes <project>/work/clips.json: [{"file", "trim", "start", "end"}], times in user.mp4 seconds.
  The edit cuts at those times; transcribe.py, segment.py and head.py run on user.mp4 as usual.
"""
import argparse, json, re, subprocess, sys, tempfile
from pathlib import Path
from common import need, run

VIDEO = {".mov", ".mp4", ".m4v", ".avi", ".mkv", ".webm", ".mts", ".3gp"}
HERE = Path(__file__).resolve().parent


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_entries",
               "format=duration:format_tags=creation_time:stream=codec_type,width,height:stream_side_data=rotation",
               "-of", "json", path], capture_output=True, text=True).stdout
    return json.loads(out)


def shape(info):
    v = next(s for s in info["streams"] if s.get("codec_type") == "video")
    w, h = v["width"], v["height"]
    if any(abs(int(d.get("rotation", 0))) % 180 == 90 for d in v.get("side_data_list", [])):
        w, h = h, w
    return w, h


def expand(args, kinds=VIDEO):
    items = []
    for a in args:
        m = re.match(r"^(.*)@([\d.]*)-([\d.]*)$", a)
        path, trim = (m.group(1), (m.group(2), m.group(3))) if m else (a, ("", ""))
        p = Path(path).expanduser()
        if p.is_dir():
            vids = [f for f in p.iterdir() if f.suffix.lower() in kinds and not f.name.startswith(".")]
            def when(f):
                tag = probe(f).get("format", {}).get("tags", {}).get("creation_time", "")
                return (tag or "~", f.stat().st_mtime, f.name)
            items += [(f, ("", "")) for f in sorted(vids, key=when)]
        elif p.is_file():
            items.append((p, trim))
        else:
            sys.exit(f"not found: {path}")
    if not items:
        sys.exit("no usable files given")
    return items


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("clips", nargs="+")
    ap.add_argument("--size", help="WIDTHxHEIGHT of user.mp4, e.g. 1080x1920")
    ap.add_argument("--fps", type=float, default=30)
    a = ap.parse_args()
    need("ffmpeg")
    project = Path(a.project).resolve()
    out = project / "work" / "public" / "user.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    items = expand(a.clips)
    if a.size:
        W, H = map(int, a.size.lower().split("x"))
    else:
        w, h = shape(probe(items[0][0]))
        W, H = (1080, round(1080 * h / w / 2) * 2) if h >= w else (round(1080 * w / h / 2) * 2, 1080)
    listing, t = [], 0.0
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for i, (path, (ss, to)) in enumerate(items):
            src = path
            if ss or to:  # cut first (stream copy is not frame exact, so re-encode lightly)
                src = Path(tmp) / f"cut{i}.mov"
                cmd = ["ffmpeg", "-v", "error", "-y"] + (["-ss", ss] if ss else []) + (["-to", to] if to else [])
                run(cmd + ["-i", str(path), "-map", "0:v:0", "-map", "0:a:0?", "-c:v", "prores_ks", "-profile:v", "3",
                           "-c:a", "pcm_s16le", str(src)])
            conv = Path(tmp) / f"part{i}.mp4"
            run([sys.executable, str(HERE / "hdr.py"), str(src), str(conv), "--fps", str(a.fps)])
            parts.append(conv)
        inputs, chains, n = [], [], len(parts)
        for i, p in enumerate(parts):
            info = probe(p)
            has_audio = any(s.get("codec_type") == "audio" for s in info["streams"])
            dur = float(info["format"]["duration"])
            inputs += ["-i", str(p)]
            chains.append(f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,"
                          f"crop={W}:{H},setsar=1,fps={a.fps},format=yuv420p[v{i}]")
            if has_audio:
                chains.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{dur}[a{i}]")
            else:
                chains.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{dur}[a{i}]")
            item, trim = items[i]
            listing.append({"file": item.name, "trim": [trim[0] or None, trim[1] or None],
                            "start": round(t, 3), "end": round(t + dur, 3)})
            t += dur
        chains.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]")
        run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", "[v]", "-map", "[a]",
             "-c:v", "libx264", "-crf", "15", "-g", "15", "-c:a", "aac", "-b:a", "192k", str(out)])
    (project / "work" / "clips.json").write_text(json.dumps(listing, indent=1, ensure_ascii=False), encoding="utf-8")
    for c in listing:
        print(f"{c['start']:7.2f} - {c['end']:7.2f}  {c['file']}")
    print(out, f"{W}x{H}, {len(listing)} clips, {t:.2f} s")
