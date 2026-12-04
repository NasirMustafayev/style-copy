#!/usr/bin/env python3
"""Synthesize an original music bed and interface sounds, then mix them under the voice.
  python soundtrack.py rendered.mp4 voice_source.mp4 events.json out.mp4
events.json: {"bpm":96, "pop":[3.05], "blip":[3.5], "check":[15.3], "whoosh":[7.2],
              "typing":[[12.0,14.2]], "chime":[25.2], "music_volume":0.32}
"""
import json, sys, tempfile, wave
from pathlib import Path
import numpy as np
from common import need, run

if len(sys.argv) != 5:
    sys.exit(__doc__)
video, voice, events, out = sys.argv[1:]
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
chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 261.6, 329.6], [196, 246.9, 293.7]]
t0, k = 0.0, 0
while t0 < D:
    c = chords[(k // 4) % 4]
    if k % 4 == 0:
        for f in c:
            add(mus, t0, tone(f / 2, beat * 4, 2.2, 0.35) * 0.16)
    for half in (0, 1):
        add(mus, t0 + half * beat / 2, tone(c[(k * 2 + half) % 3] * 2, 0.5, 0.11) * 0.12)
    tt = np.arange(int(0.18 * SR)) / SR
    add(mus, t0, np.sin(2 * np.pi * (48 + 60 * np.exp(-tt * 35)) * tt) * np.exp(-tt * 16) * 0.35)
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
    x, y, s = rng.standard_normal(n), np.zeros(n), 0.0
    shape = np.sin(np.pi * np.arange(n) / n) ** 2
    for i in range(n):
        s += (0.02 + 0.25 * shape[i]) * (x[i] - s)
        y[i] = s
    add(sfx, t - 0.15, y * shape * 0.5)
for a, b in ev.get("typing", []):
    for t in np.arange(a, b, 0.055):
        n = int(0.025 * SR)
        add(sfx, t, rng.standard_normal(n) * env(n, 0.001, 0.004) * 0.22)
for t in ev.get("chime", []):
    for i, f in enumerate((784, 988, 1175, 1568)):
        add(sfx, t + i * 0.06, tone(f, 0.8, 0.22) * 0.2)

with tempfile.TemporaryDirectory() as tmp:
    for name, b in (("music", mus), ("sfx", sfx)):
        with wave.open(f"{tmp}/{name}.wav", "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes())
    st = "aformat=channel_layouts=stereo"
    graph = (f"[1:a]highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=150,"
             f"loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,{st},asplit[v][key];"
             f"[2:a]{st},volume={ev.get('music_volume', 0.32)}[m0];"
             f"[m0][key]sidechaincompress=threshold=0.04:ratio=4:release=300[m];[3:a]{st},volume=0.5[s];"
             f"[v][m][s]amix=inputs=3:normalize=0,alimiter=limit=0.85:level=false[a]")
    run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", voice, "-i", f"{tmp}/music.wav", "-i", f"{tmp}/sfx.wav",
         "-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-ar", "48000", "-t", str(D), "-movflags", "+faststart", out])
print(out)
