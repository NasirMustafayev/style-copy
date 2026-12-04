#!/usr/bin/env python3
"""Speech to word timings with faster-whisper (CUDA when available). Writes <out>.json and <out>.srt.
  python transcribe.py video.mp4 out_prefix [--lang az] [--model large-v3-turbo]
"""
import argparse, json, os
from pathlib import Path
import numpy as np
from common import MODELS, need, nvidia, run

ap = argparse.ArgumentParser()
ap.add_argument("input")
ap.add_argument("out")
ap.add_argument("--lang")
ap.add_argument("--model", default="large-v3-turbo")
a = ap.parse_args()

gpu = nvidia()
if gpu and os.name == "nt":  # make the pip-installed CUDA DLLs visible
    import site
    for sp in site.getsitepackages():
        for d in Path(sp, "nvidia").glob("*/bin"):
            os.add_dll_directory(str(d))
            os.environ["PATH"] = f"{d}{os.pathsep}{os.environ['PATH']}"
from faster_whisper import WhisperModel


# decode with ffmpeg: faster-whisper's own decoder breaks with some PyAV versions
need("ffmpeg")
Path(a.out).resolve().parent.mkdir(parents=True, exist_ok=True)
audio = np.frombuffer(run(["ffmpeg", "-v", "error", "-i", a.input, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                          capture_output=True).stdout, np.float32)


def transcribe(device, compute):
    model = WhisperModel(a.model, device=device, compute_type=compute, download_root=str(MODELS / "whisper"))
    segments, info = model.transcribe(audio, language=a.lang, word_timestamps=True, vad_filter=True)
    return list(segments), info, device


try:
    segs, info, used = transcribe("cuda", "float16") if gpu else transcribe("cpu", "int8")
except Exception as e:
    if not gpu:
        raise
    print("CUDA failed, using CPU:", e)
    segs, info, used = transcribe("cpu", "int8")


def ts(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


words = [{"start": round(w.start, 3), "end": round(w.end, 3), "word": w.word.strip()} for s in segs for w in s.words]
Path(a.out + ".json").write_text(json.dumps({"language": info.language, "device": used, "words": words,
    "segments": [{"start": s.start, "end": s.end, "text": s.text.strip()} for s in segs]}, ensure_ascii=False, indent=1),
    encoding="utf-8")
Path(a.out + ".srt").write_text("".join(f"{i}\n{ts(s.start)} --> {ts(s.end)}\n{s.text.strip()}\n\n"
                                        for i, s in enumerate(segs, 1)), encoding="utf-8")
print(f"{info.language} | {len(words)} words | {used}")
