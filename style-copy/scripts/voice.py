#!/usr/bin/env python3
"""Use an audio file the user provides as the voice of a video. (Nothing is recorded here.)

  python voice.py <project> <audio file or folder> [more ...] [--sync <video>] [--keep-silence]
                  [--studio] [--tighten [SECONDS]] [--cut START-END ...]

- Takes audio or video files (m4a, mp3, wav, ogg, opus, MOV, mp4 ...); several are joined in order.
  Trim one with @start-end in seconds: "memo.m4a@2-40".
- Writes <project>/work/public/voice.wav and <project>/work/voice.json (where each file starts).
  Silence at the very start and end is cut unless --keep-silence is given.
- --sync <video>: for a separate audio file of the SAME speech as the video (an external microphone).
  It finds the offset and lines the recording up with the video, so lips still match.

- --studio: tone and level treatment (rumble and hiss down, less boxiness, clearer top end, de-essing,
  compression, -16 LUFS). It cannot remove a strong room echo or turn a poor microphone into a good one.
- --tighten: shorten every pause to SECONDS (default 0.18).
- --cut START-END: remove a stumble or a sentence said twice; times from the transcript of the
  file made WITHOUT --tighten and --cut. Repeat the option for more.
  voice.json "kept" lists [source start, source end, new start] for every piece that stayed.

Then transcribe voice.wav for word timings, time the edit to it, and pass voice.wav to soundtrack.py.
"""
import argparse, json, tempfile
from pathlib import Path
import numpy as np
from clips import VIDEO, expand
from common import need, run

AUDIO = {".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".flac", ".wma", ".aif", ".aiff", ".caf", ".amr"}
SR = 48000


def read(path, rate=SR, ss="", to=""):
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", ss] if ss else []) + (["-to", to] if to else [])
    raw = run(cmd + ["-i", path, "-vn", "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def loud(x, rate):
    """loudness per 10 ms, in dB"""
    hop = rate // 100
    n = len(x) // hop
    return 10 * np.log10(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-8)


STUDIO = ("highpass=f=75,afftdn=nr=10:nf=-45,equalizer=f=130:t=q:w=1:g=1.5,equalizer=f=280:t=q:w=1.1:g=-3.5,"
          "equalizer=f=520:t=q:w=1.4:g=-2,equalizer=f=3600:t=q:w=1:g=2.5,deesser=i=0.35:m=0.5:f=0.5,"
          "aexciter=level_in=1:level_out=1:amount=1.4:drive=6:blend=0:freq=7000:ceil=18000,"
          "treble=g=2:f=9000,acompressor=threshold=-20dB:ratio=3:attack=8:release=160:makeup=2,"
          "loudnorm=I=-16:TP=-1.5:LRA=7")


def cut_up(x, ranges, tighten):
    """remove ranges and long pauses; returns the audio and [source start, source end, new start] pieces"""
    drop = np.zeros(len(x), bool)
    for a_, b_ in ranges:
        drop[int(a_ * SR):int(b_ * SR)] = True
    if tighten is not None:
        db, hop = loud(x, SR), SR // 100
        quiet = db < max(-45.0, np.percentile(db, 95) - 30)
        i = 0
        while i < len(quiet):
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if (j - i) / 100 > tighten + 0.06:  # keep half of the allowed pause on each side
                half = int(tighten * SR / 2)
                drop[i * hop + half:j * hop - half] = True
            i = j + 1
    edges = np.flatnonzero(np.diff(np.concatenate([[1], drop.astype(np.int8), [1]])))
    out, kept, t, fade = [], [], 0.0, int(0.008 * SR)
    for a_, b_ in zip(edges[::2], edges[1::2]):
        part = x[a_:b_].copy()
        n = min(fade, len(part) // 2)
        part[:n] *= np.linspace(0, 1, n)
        part[len(part) - n:] *= np.linspace(1, 0, n)
        out.append(part)
        kept.append([round(a_ / SR, 3), round(b_ / SR, 3), round(t, 3)])
        t += len(part) / SR
    return np.concatenate(out), kept


def offset(video_audio, recording, rate):
    """seconds to add to a time in the recording to get the time in the video, and how sure that is (0-1)"""
    def shape(x):
        d = np.diff(loud(x, rate), prepend=-80.0)  # changes in loudness survive different microphones
        return (d - d.mean()) / (d.std() + 1e-9)
    a, b = shape(video_audio), shape(recording)
    size = 1 << int(np.ceil(np.log2(len(a) + len(b))))
    c = np.fft.irfft(np.fft.rfft(a, size) * np.conj(np.fft.rfft(b, size)), size)
    c = np.concatenate([c[size - len(b) + 1:], c[:len(a)]])
    lags = np.arange(-len(b) + 1, len(a))
    i = int(np.argmax(c))
    lag = lags[i]
    lo, hi = max(0, lag), min(len(a), len(b) + lag)
    sure = float(np.corrcoef(a[lo:hi], b[lo - lag:hi - lag])[0, 1]) if hi - lo > 200 else 0.0
    return lag / 100, sure


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("files", nargs="+")
    ap.add_argument("--sync", help="video with the same speech; line the recording up with it")
    ap.add_argument("--keep-silence", action="store_true")
    ap.add_argument("--studio", action="store_true")
    ap.add_argument("--tighten", nargs="?", type=float, const=0.18)
    ap.add_argument("--cut", action="append", default=[], help="START-END seconds to remove")
    a = ap.parse_args()
    if a.sync and (a.tighten is not None or a.cut):
        ap.error("--sync keeps the video's timing: it cannot be combined with --tighten or --cut")
    need("ffmpeg")
    project = Path(a.project).resolve()
    out = project / "work" / "public" / "voice.wav"
    out.parent.mkdir(parents=True, exist_ok=True)
    parts, listing, t = [], [], 0.0
    for path, (ss, to) in expand(a.files, AUDIO | VIDEO):
        x = read(path, ss=ss, to=to)
        if not len(x):
            raise SystemExit(f"no sound in {path.name}")
        parts.append(x)
        listing.append({"file": path.name, "start": round(t, 3), "end": round(t + len(x) / SR, 3)})
        t += len(x) / SR
    x = np.concatenate(parts)
    info = {"files": listing}
    if a.sync:
        ref = read(Path(a.sync))
        shift, sure = offset(ref, x, SR)
        if sure < 0.25:
            raise SystemExit(f"could not line this up with the video (match {sure:.2f}): is it the same speech? "
                             "To use it as a voice-over instead, run again without --sync.")
        s = int(round(shift * SR))
        y = np.zeros(len(ref), np.float32)
        lo, hi = max(0, s), min(len(ref), len(x) + s)
        y[lo:hi] = x[lo - s:hi - s]
        x, info = y, {"files": listing, "synced_to": Path(a.sync).name, "shift": shift, "match": round(sure, 2)}
        print(f"synced: shift {shift:+.2f} s, match {sure:.2f}")
    elif not a.keep_silence:
        db = loud(x, SR)
        heard = np.flatnonzero(db > max(-50.0, np.percentile(db, 95) - 35))
        if len(heard):
            lo = max(0, heard[0] * (SR // 100) - SR // 5)
            hi = min(len(x), (heard[-1] + 1) * (SR // 100) + SR // 3)
            x, info["cut_from_start"] = x[lo:hi], round(lo / SR, 3)
            for c in listing:
                c["start"], c["end"] = (round(min(max(c[k] - lo / SR, 0), len(x) / SR), 3) for k in ("start", "end"))
    if a.cut or a.tighten is not None:
        before = len(x) / SR
        x, info["kept"] = cut_up(x, [tuple(map(float, c.split("-"))) for c in a.cut], a.tighten)
        info["removed"] = round(before - len(x) / SR, 2)
        print(f"removed {info['removed']} s of pauses and cuts")
    info["studio"] = a.studio
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "v.f32"
        x.tofile(raw)
        run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw] + (["-af", STUDIO, "-ar", str(SR)] if a.studio else []) + ["-c:a", "pcm_s16le", out])
    info["duration"] = round(len(x) / SR, 3)
    (project / "work" / "voice.json").write_text(json.dumps(info, indent=1, ensure_ascii=False), encoding="utf-8")
    print(out, f"{info['duration']:.2f} s from {len(listing)} file(s)")
