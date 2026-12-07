# Style Copy

Copy the editing style of a social video you like onto your own footage. Give Claude a link to an Instagram Reel, TikTok or YouTube Short (or a video file) and your own clip, and Style Copy measures the reference frame by frame: its cuts, camera moves (zooms, punch-ins, pans), transitions, text animation, motion graphics, 3D elements, background treatment and sound. It writes a plan, shows it to you, and after you approve it rebuilds that style on your footage. It can also make a faceless motion-graphics video from a topic you describe, with no camera footage.

You do not need editing software or coding knowledge. Claude asks before installing anything and shows you the on-screen text before building.

## Use

```
/style-copy <reference link or file> <your video>
```

Or say it in plain words: "Edit my video like this reel." You can add several references, several clips, an audio file, product photos, and your own wishes ("warmer colours", "no emoji").

## What it runs on your computer

Everything is processed locally. Your videos, audio and photos are not uploaded anywhere by this plugin.

The skill runs its bundled Python scripts (in `skills/style-copy/scripts`) and these local tools:

- **FFmpeg** for cutting, converting and mixing video and audio
- **Remotion** (`@remotion/cli` 4.0.370) and **HyperFrames** (0.10.10), run through `npx --no-install` from a private folder, to render the edit
- **faster-whisper** to transcribe speech, so on-screen words match what you say
- **Robust Video Matting** (ONNX) to cut you out from the background
- **Blender**, only if you agree, to render 3D text and objects
- **yt-dlp** to download the reference video you link to

## What it downloads, and when

On first use, after asking you once, setup installs into `~/.style-copy` (no admin password):

- Python 3.10+ via [uv](https://github.com/astral-sh/uv) 0.13.12 from GitHub, only if your computer has no suitable Python
- Python packages from PyPI: certifi, yt-dlp, numpy, pillow, faster-whisper, onnxruntime, and private FFmpeg and Node.js builds if you have none
- Node packages from npm, pinned in `templates/remotion/package.json`: Remotion 4.0.370, React 19.2.0, HyperFrames 0.10.10, Fontsource fonts 5.3.0
- Remotion's headless render browser
- The Robust Video Matting model (about 15 MB) from its GitHub release

Later, only when needed:

- The Whisper large-v3-turbo model (about 1.6 GB) from Hugging Face on the first transcription
- The reference video, from the link you give (public posts only; for a private post you save the file yourself)
- Optional AI voice enhancer (Resemble Enhance, about 1.5 GB, from Hugging Face and PyTorch) only if you ask for studio sound and say yes
- Optional Blender, through Homebrew, winget or snap, only if you say yes

No data is sent to any other service. Nothing is collected about you.

## Requirements

- Mac with Apple Silicon (M1 or newer) or Windows 10/11 64-bit (tested on a MacBook Pro M1 Pro, 16 GB RAM; Windows, Linux and Intel Macs untested)
- At least 8 GB RAM (16 GB recommended)
- At least 10 GB free disk space (20 GB recommended; the tools take about 5 GB)
- Claude Code on a paid Claude plan
- Internet for setup (about 5 GB download)
- GPU: not required, but on Windows an NVIDIA GPU with CUDA (RTX, 4 GB+ video memory) is recommended: background cutout and transcription run on it and are much faster

## Rules

Copy the style only. Do not use another creator's footage, logo, watermark or music; the skill makes original music instead. Follow the terms of the platform you download from.

## License

MIT. Tools installed during setup have their own licenses, listed in `skills/style-copy/THIRD_PARTY.md` (for example, Remotion is free for individuals and companies of up to 3 people; Robust Video Matting is GPL-3.0).
