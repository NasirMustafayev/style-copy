#!/usr/bin/env python3
"""Music, interface sounds and the voice, mixed into the final video.
  python soundtrack.py rendered.mp4 voice_source.mp4 events.json out.mp4
  python soundtrack.py rendered.mp4 none events.json out.mp4        (no voice: faceless videos)
events.json: {"bpm":96, "style":"warm", "pop":[3.05], "blip":[3.5], "check":[15.3], "whoosh":[7.2],
              "typing":[[12.0,14.2]], "chime":[25.2], "hit":[0.5], "riser":[[2.0,3.0]], "music_volume":0.32}
style: warm (soft chords), drive (chords with kick, clap and hats) or tech (dark pulse and arpeggio).
The voice may be any audio or video file: the footage itself, or work/public/voice.wav from voice.py.
"voice_ready": true when voice.py --studio already treated the voice.
"voice_start": seconds into the video where it begins. "original": a video or audio file whose sound
stays quietly underneath a different voice (room sound), at "original_volume" (default 0.12).
"music_file": "work/public/song.mp3" uses the user's own track instead (only music they have the rights
to; "music_start": seconds to skip). It is looped or cut to length and faded.
"sfx_files": [[3.0, "work/sfx/Whoosh.wav", -6], ...] lays real sound files (e.g. Meta Sound Collection
whooshes, see references/meta-sounds.md) on the cuts, their loudest moment on the given time; gain in dB.
"""
import json, sys, tempfile, wave
from pathlib import Path
import numpy as np
from common import need, run

if len(sys.argv) != 5:
    sys.exit(__doc__)
video, voice, events, out = sys.argv[1:]
voice = None if voice.lower() == "none" else voice
need("ffmpeg")
ev = json.loads(Path(events).read_text(encoding="utf-8"))
D = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video],
              capture_output=True).stdout)
SR = 48000
N = int(D * SR)
mus, sfx = np.zeros(N), np.zeros(N)
rng = np.random.default_rng(3)


def add(buf, at, sig):
    i = max(0, int(at * SR))
    if i < N:
        j = min(N, i + len(sig))
        buf[i:j] += sig[:j - i]


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / attack) * np.exp(-t / decay)


def tone(f, dur, decay, attack=0.005):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(n, attack, decay)


beat = 60 / ev.get("bpm", 96)
style = ev.get("style", "warm")
chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 261.6, 329.6], [196, 246.9, 293.7]]
if style == "tech":
    chords = [[110, 130.8, 164.8], [98, 116.5, 146.8], [87.3, 103.8, 130.8], [98, 123.5, 146.8]]


def noise(n, color=0.5):
    x, y, s_ = rng.standard_normal(n), np.zeros(n), 0.0
    for i in range(n):
        s_ += color * (x[i] - s_)
        y[i] = s_
    return y


kick_t = np.arange(int(0.25 * SR)) / SR
KICK = np.sin(2 * np.pi * (45 + 90 * np.exp(-kick_t * 30)) * kick_t) * np.exp(-kick_t * 11)
CLAP = rng.standard_normal(int(0.18 * SR)) * env(int(0.18 * SR), 0.002, 0.045)
HAT = np.diff(rng.standard_normal(int(0.05 * SR) + 1)) * env(int(0.05 * SR), 0.001, 0.012)
t0, k = 0.0, 0
while t0 < D:
    c = chords[(k // 4) % 4]
    if style == "tech":
        for half in range(4):
            add(mus, t0 + half * beat / 4, tone(c[(k * 4 + half) % 3] * 4, 0.2, 0.05) * 0.07)
        add(mus, t0, tone(c[0] / 2, beat, 0.25, 0.01) * 0.3)
        add(mus, t0, KICK * 0.5)
        if k % 2:
            add(mus, t0, CLAP * 0.16)
        add(mus, t0 + beat / 2, HAT * 0.12)
    else:
        if k % 4 == 0:
            for f in c:
                add(mus, t0, tone(f / 2, beat * 4, 2.2, 0.35) * 0.16)
        for half in (0, 1):
            add(mus, t0 + half * beat / 2, tone(c[(k * 2 + half) % 3] * 2, 0.5, 0.11) * 0.12)
        add(mus, t0, KICK[:int(0.18 * SR)] * 0.35 * np.exp(-kick_t[:int(0.18 * SR)] * 5))
        if style == "drive":
            add(mus, t0, tone(c[0] / 2, beat * 0.9, 0.3, 0.01) * 0.22)
            if k % 2:
                add(mus, t0, CLAP * 0.2)
            for q in (0, 1):
                add(mus, t0 + q * beat / 2, HAT * (0.1 if q else 0.06))
    t0 += beat
    k += 1
clock = np.arange(N) / SR
mus *= np.clip(clock / 0.6, 0, 1) * np.clip((D - clock) / 0.8, 0, 1)


def pop(at, f, gain):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    add(sfx, at, np.sin(2 * np.pi * (f * t + f * 3 * t * t)) * env(n, 0.002, 0.025) * gain)


for t in ev.get("pop", []):
    pop(t, 430, 0.28)
for t in ev.get("blip", []):
    pop(t, 720, 0.3)
for t in ev.get("check", []):
    pop(t, 1050, 0.3)
    pop(t + 0.07, 1400, 0.22)
for t in ev.get("whoosh", []):
    n = int(0.4 * SR)
    shape = np.sin(np.pi * np.arange(n) / n) ** 2
    x, y, s_ = rng.standard_normal(n), np.zeros(n), 0.0
    for i in range(n):
        s_ += (0.02 + 0.25 * shape[i]) * (x[i] - s_)
        y[i] = s_
    add(sfx, t - 0.15, y * shape * 0.5)
for a, b in ev.get("typing", []):
    for t in np.arange(a, b, 0.055):
        n = int(0.025 * SR)
        add(sfx, t, rng.standard_normal(n) * env(n, 0.001, 0.004) * 0.22)
for t in ev.get("hit", []):
    n = int(1.2 * SR)
    tt = np.arange(n) / SR
    add(sfx, t, (np.sin(2 * np.pi * (38 + 70 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 3.5) * 0.7
                 + noise(n, 0.3) * env(n, 0.002, 0.08) * 0.35))
for a, b in ev.get("riser", []):
    n = int((b - a) * SR)
    if n > 0:
        ramp = np.linspace(0, 1, n) ** 2
        add(sfx, a, noise(n, 0.05) * ramp * 0.5 + np.sin(2 * np.pi * np.cumsum(300 + 900 * ramp) / SR) * ramp * 0.08)
for t in ev.get("chime", []):
    for i, f in enumerate((784, 988, 1175, 1568)):
        add(sfx, t + i * 0.06, tone(f, 0.8, 0.22) * 0.2)
# real sound files (e.g. Meta Sound Collection whooshes in work/sfx): [time, file, gain dB]; the loudest
# moment of the sound lands on `time`, so a whoosh peaks exactly on the cut
_cache = {}
for item in ev.get("sfx_files", []):
    at, path, db = item[0], item[1], item[2] if len(item) > 2 else -6
    if path not in _cache:
        raw = run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                  capture_output=True, text=False).stdout
        x = np.frombuffer(raw, dtype=np.float32).astype(float)
        env_ = np.convolve(np.abs(x), np.ones(480) / 480, mode="same")
        _cache[path] = (x, int(np.argmax(env_)) / SR)
    x, peak = _cache[path]
    add(sfx, at - peak, x * 10 ** (db / 20))

with tempfile.TemporaryDirectory() as tmp:
    for name, b in (("music", mus), ("sfx", sfx)):
        with wave.open(f"{tmp}/{name}.wav", "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
    music = f"{tmp}/music.wav"
    if ev.get("music_file"):  # the user's own track, looped or cut to length, faded in and out
        music = f"{tmp}/own.wav"
        run(["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-ss", str(ev.get("music_start", 0)),
             "-i", ev["music_file"], "-t", str(D), "-af",
             f"loudnorm=I=-16:TP=-2,afade=t=in:d=0.4,afade=t=out:st={max(0, D - 1.2)}:d=1.2", "-ar", str(SR), music])
    st = "aformat=channel_layouts=stereo"
    vol = ev.get("music_volume", 0.32 if voice else 0.9)
    if voice:
        delay = int(max(0, ev.get("voice_start", 0)) * 1000)
        inputs = ["-i", video, "-i", voice, "-i", music, "-i", f"{tmp}/sfx.wav"]
        under, extra, count = "", "", 3
        if ev.get("original"):  # the footage's own sound, kept low under a different voice
            inputs += ["-i", ev["original"]]
            under = f"[4:a]{st},volume={ev.get('original_volume', 0.12)},apad,atrim=0:{D}[o];"
            extra, count = "[o]", 4
        # pad the voice to the full length: a shorter recording must not cut the music off
        treat = "" if ev.get("voice_ready") else ("highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:"
                                                   "attack=10:release=150,")  # voice.py --studio did this already
        graph = (f"[1:a]{treat}loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,{st},adelay={delay}:all=1,apad,atrim=0:{D},asplit[v][key];"
                 f"[2:a]{st},volume={vol}[m0];"
                 f"[m0][key]sidechaincompress=threshold=0.04:ratio=4:release=300[m];[3:a]{st},volume=0.5[s];{under}"
                 f"[v][m][s]{extra}amix=inputs={count}:normalize=0,alimiter=limit=0.85:level=false[a]")
    else:
        graph = (f"[1:a]{st},volume={vol}[m];[2:a]{st},volume=0.6[s];"
                 f"[m][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5,alimiter=limit=0.89:level=false[a]")
        inputs = ["-i", video, "-i", music, "-i", f"{tmp}/sfx.wav"]
    run(["ffmpeg", "-v", "error", "-y", *inputs,
         "-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-ar", "48000", "-t", str(D), "-movflags", "+faststart", out])
print(out)
