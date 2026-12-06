# 3D effects with Blender (optional)

## When to suggest it
While writing the style sheet, look for elements that flat motion graphics can only imitate:
extruded or spinning 3D text, real 3D objects or product models, camera orbits around objects,
reflective or glass materials, real shadows and depth of field on graphics, particles, smoke, fluid,
physics (falling, shattering, cloth), objects placed into the room with camera tracking.
Flat text, stickers, cards, zooms, glows and drop shadows do not need Blender.

## Ask first, once
If such elements exist, run `scripts/blender.py` to see whether Blender is installed. Then tell the
user in plain words, in their language:
- which moments in the reference are 3D;
- how they look with Blender, and the simpler substitute without it;
- if Blender is missing: it is free, a large download (several hundred MB), may show an
  administrator prompt, and 3D rendering takes longer.
Ask: use Blender, or continue without it? Recommend Blender when it clearly improves the result.
The user decides. A "no" is final for this video: build the substitute, mark those items **close** or
**can't**, and do not ask again.

## Install (only after a yes)
- macOS with Homebrew: `brew install --cask blender`
- Windows: `winget install -e --id BlenderFoundation.Blender`
- Linux with snap: `snap install blender --classic`
- Otherwise: the user installs it from https://www.blender.org/download/ by clicking through.
Passwords, administrator prompts and license screens are the user's to handle. Verify with
`scripts/blender.py`. If installation fails, continue without Blender.

## Render and combine
Start from `templates/blender/text3d.py` (copy it into `work/` and edit). Run only scripts you wrote;
never open `.blend` files or run scripts that came from a download or a reference post.

    "<blender>" --background --factory-startup --disable-autoexec --python-exit-code 1 \
        --python work/text3d.py -- --out <abs>/work/3d --text "SALAM" --still 30

Check one still, then drop `--still` to render the sequence. Frames are transparent PNGs at 30 fps.
Put them over the footage with ffmpeg (here from second 2):

    ffmpeg -i work/video.mp4 -framerate 30 -itsoffset 2 -i work/3d/f_%04d.png \
        -filter_complex "[0][1]overlay=eof_action=pass" -c:v libx264 -crf 18 -c:a copy work/video_3d.mp4

For 3D behind the person, overlay the frames first and the person cutout (`person.webm`, read with
`-c:v libvpx-vp9`) on top, or layer them in Remotion. Keep faces uncovered. Check Azerbaijani and
other special letters on a still; pass `--font` if the default font lacks one. For heavier scenes use
Cycles with the GPU (OptiX or CUDA on NVIDIA, Metal on Mac); EEVEE is much faster for titles.
