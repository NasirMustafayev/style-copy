# Rendering

## Remotion (bundled template)
Put `user.mp4` (output of hdr.py), thumbnails and an optional `person.webm` into `<project>/work/public`.
Write `<project>/work/timeline.json` (schema: `~/.style-copy/remotion/src/types.ts`, sample:
`templates/example-timeline.json`). Then, from `~/.style-copy/remotion`:

    <venv python> <skill>/scripts/run.py npx remotion still src/index.tsx StyleCopy <project>/work/check.png --frame=60 --props=<project>/work/timeline.json --public-dir=<project>/work/public
    <venv python> <skill>/scripts/run.py npx remotion render src/index.tsx StyleCopy <project>/work/video.mp4 --props=<project>/work/timeline.json --public-dir=<project>/work/public --crf=18

Use absolute paths. For a look the template does not have, copy `src/StyleCopy.tsx` into the project
folder's own Remotion source and extend it; do not edit the installed copy for one video.

## HyperFrames (installed alongside)
For HTML-based motion graphics: `<venv python> <skill>/scripts/run.py npx hyperframes --help` inside `~/.style-copy/remotion`.

## Sound
    <venv python> scripts/soundtrack.py work/video.mp4 work/user.mp4 work/events.json out/final.mp4
