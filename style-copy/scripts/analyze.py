#!/usr/bin/env python3
"""Break a video down for style recreation: cuts, beats, color, contact sheets."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

if len(sys.argv) != 3:
    sys.exit("usage: analyze.py <video> <outdir>")
video, out = str(Path(sys.argv[1]).resolve()), Path(sys.argv[2]).resolve()
out.mkdir(parents=True, exist_ok=True)


def run(args):
    return subprocess.run(args, check=True, capture_output=True).stdout


info = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format",
                       "-show_streams", video]))
vs = next(s for s in info["streams"] if s["codec_type"] == "video")
has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
num, den = map(int, vs["avg_frame_rate"].split("/"))
fps = num / den if den and num else 30.0

# Decode every frame small, at a constant rate, so index / fps is the timestamp.
W, H = 160, 284
rot = any(abs(int(d.get("rotation", 0))) % 180 == 90 for d in vs.get("side_data_list", []))
sw, sh = (vs["height"], vs["width"]) if rot else (vs["width"], vs["height"])
if sw > sh:
    W, H = 284, 160
H = max(2, round(W * sh / sw / 2) * 2)
raw = run(["ffmpeg", "-v", "error", "-i", video, "-map", "0:v:0", "-vf",
           f"fps={fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
n = len(fr)
duration = n / fps

# Cut = pixel change AND histogram change that stands out from the surrounding motion.
diff, hist = np.zeros(n), np.zeros(n)
prev_g = prev_h = None
for i, f in enumerate(fr):
    g = f.mean(axis=2)
    h = np.concatenate([np.histogram(f[..., c], 32, (0, 256))[0] for c in range(3)]) / (W * H * 3)
    if prev_g is not None:
        diff[i] = np.abs(g - prev_g).mean()
        hist[i] = np.abs(h - prev_h).sum() / 2
    prev_g, prev_h = g, h
score = diff / 255 + hist
cuts, rad, gap = [], int(fps / 2), max(3, int(fps * 0.15))
for i in range(1, n):
    local = np.median(score[max(1, i - rad): i + rad + 1])
    if score[i] > 0.22 and score[i] > 3 * local + 0.05 and score[i] == score[max(1, i - gap): i + gap + 1].max():
        cuts.append(i)


def sheet(indices, path, cols):
    tw = 240
    th = round(tw * H / W)
    # extract at higher resolution than the analysis frames
    sel = "+".join(f"eq(n\\,{i})" for i in indices)
    data = run(["ffmpeg", "-v", "error", "-i", video, "-map", "0:v:0", "-vf",
                f"fps={fps},select='{sel}',scale={tw}:{th}", "-fps_mode", "passthrough",
                "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    tiles = np.frombuffer(data, np.uint8).reshape(-1, th, tw, 3)
    rows = (len(tiles) + cols - 1) // cols
    im = Image.new("RGB", (cols * tw, rows * (th + 16)), "black")
    d = ImageDraw.Draw(im)
    for k, (idx, t) in enumerate(zip(indices, tiles)):
        x, y = k % cols * tw, k // cols * (th + 16)
        im.paste(Image.fromarray(t), (x, y + 16))
        d.text((x + 4, y + 2), f"{idx / fps:.2f}s  f{idx}", fill="white")
    im.save(path, quality=88)


for old in list(out.glob("overview_*.jpg")) + list(out.glob("cut_*.jpg")):
    old.unlink()
step = max(1, round(fps / 2)) if duration <= 90 else max(1, round(n / 180))
samples = list(range(0, n, step))
for p, s in enumerate(range(0, len(samples), 30)):
    sheet(samples[s:s + 30], out / f"overview_{p + 1:02d}.jpg", 6)
for k, c in enumerate(cuts[:60]):
    sheet(list(range(max(0, c - 6), min(n, c + 6))), out / f"cut_{k + 1:02d}.jpg", 6)

audio = None
if has_audio:
    wav = out / "audio.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "22050", str(wav)])
    pcm = run(["ffmpeg", "-v", "error", "-i", str(wav), "-f", "f32le", "-"])
    x = np.frombuffer(pcm, np.float32)
    N, hop, sr = 1024, 256, 22050
    if len(x) > N * 8:
        win = np.hanning(N)
        mags = np.array([np.abs(np.fft.rfft(x[i:i + N] * win)) for i in range(0, len(x) - N, hop)])
        flux = np.r_[0, np.maximum(np.diff(np.log1p(10 * mags), axis=0), 0).sum(axis=1)]
        rate = sr / hop
        thr = flux.mean() + 1.2 * flux.std()
        onsets, last = [], -1.0
        for i in range(1, len(flux) - 1):
            t = (i * hop + N / 2) / sr
            if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] > flux[i + 1] and t - last > 0.1:
                onsets.append(round(t, 3))
                last = t
        e = flux - flux.mean()
        lags = np.arange(int(rate * 60 / 190), min(int(rate * 60 / 70), len(e) - 1))
        bpm = None
        if len(lags):
            ac = np.array([np.dot(e[:-l], e[l:]) / (len(e) - l) for l in lags])
            # mild preference for tempi near 120 to avoid half/double picks
            w = np.exp(-0.5 * (np.log2(60 * rate / lags / 120) / 0.9) ** 2)
            bpm = round(float(60 * rate / lags[np.argmax(ac * w)]), 1)
        on_beat = sum(any(abs(c / fps - o) <= 0.08 for o in onsets) for c in cuts)
        audio = {"estimated_bpm": bpm, "onsets_s": onsets, "cuts_near_an_onset": f"{on_beat}/{len(cuts)}",
                 "rms_dbfs": round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)}

edges = [0] + cuts + [n]
shots = []
for a, b in zip(edges, edges[1:]):
    px = fr[a:b:max(1, (b - a) // 8)].reshape(-1, 3).astype(float)
    mx, mn = px.max(axis=1), px.min(axis=1)
    shots.append({"start_s": round(a / fps, 3), "end_s": round(b / fps, 3), "length_s": round((b - a) / fps, 3),
                  "motion": round(float(np.median(diff[a + 1:b])) if b - a > 1 else 0.0, 2),
                  "mean_rgb": [round(float(v)) for v in px.mean(axis=0)],
                  "contrast": round(float(px.mean(axis=1).std()), 1),
                  "saturation": round(float(((mx - mn) / np.maximum(mx, 1)).mean()), 3)})
report = {"file": video, "width": sw, "height": sh, "fps": round(fps, 3), "duration_s": round(duration, 3),
          "color_transfer": vs.get("color_transfer"), "cut_times_s": [round(c / fps, 3) for c in cuts],
          "shots": shots, "audio": audio}
(out / "report.json").write_text(json.dumps(report, indent=1))
print(f"{sw}x{sh} {fps:.2f}fps {duration:.1f}s | {len(cuts)} cuts | "
      f"bpm {audio and audio['estimated_bpm']} | cuts on onsets {audio and audio['cuts_near_an_onset']}")
print(out)
