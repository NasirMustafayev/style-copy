# Building the edit

## Files
`render.py <project> init` (add `--faceless` for a video without a person) creates `work/src/` with a
starter `Reel.tsx` (replace all of it), `index.tsx` and, for a person, `head.json` (overwritten by
`head.py`). Media goes in `work/public/`: `user.mp4` (several clips are already joined into it by
`clips.py`; `work/clips.json` gives each clip's start and end), `person.webm`, stills, and logos or
screenshots the user owns:

    <py> <skill>/scripts/run.py ffmpeg -ss 2.0 -i work/public/user.mp4 -frames:v 1 work/public/t0.jpg

Set `DURATION` (seconds) and `SIZE` (`[1080, 1920]` vertical, `[1920, 1080]` horizontal). Import effects
from `'../../fx'`; the path is right after `render.py` copies the sources next to the installed Remotion.
Do not render with `npx` directly.

    <py> <skill>/scripts/render.py <project> still 45 <project>/work/check.png
    <py> <skill>/scripts/render.py <project> video <project>/work/video.mp4
    <py> <skill>/scripts/soundtrack.py <project>/work/video.mp4 <project>/work/public/user.mp4 <project>/work/events.json <project>/out/final.mp4

Render stills often while building and look at them. To check motion, render the video and look at
it with `frames.py` exactly as you studied the reference, section by section, side by side.

## Measuring the reference's motion
    <py> <skill>/scripts/frames.py ref/reference.mp4 4.5 6.0 analysis/frames_04.jpg 15

Every frame is labelled with its time. For each section write down in `style.md`:
- **camera**: push-in, punch-in, pan or roll; start and end scale (e.g. 1.0 -> 1.35); how long; smooth
  or snap; where it zooms to (face, hands, object); handheld shake.
- **transition**: which kind (table below), how many frames, white or black frames, blur, RGB split.
- **text**: font look, size against the frame, color, fill, shadow or glow, position; whether it
  animates per letter or per word, how (typed, blurred in, popped, dropped, scrambled, rising), the
  delay between letters (count frames), how it leaves (cut, blur, backspace, fly off).
Copy those numbers into `Cam` keys, `Shots` lengths and `AnimText` `mode`, `stagger` and `dur`.

## Building blocks (source: `<skill>/templates/remotion/src/fx/`, read it before building)
Times are seconds; `d` = seconds since the element started, `t` = current time.

**Structure, camera, transitions**
| Need | Use |
|---|---|
| sequence of shots with transitions | `Shots t shots=[{at, cut, len, node: d => ...}]` |
| transitions | `cut`: `flash` (blown-out white blur), `zoom` (zoom-blur burst), `blur` (defocus dissolve), `whip` `whipLeft` `whipUp` (pan with motion blur), `glitch` (RGB split, slices), `push` `pushUp` (UI slide), `shrink` (into a card and out), `invert`, `dip`, `dipWhite`, `spin` |
| push-in, punch-in, pan, roll, shake | `Cam t keys=[[time, scale, x, y, rotate]] ease o shake` (motion blur is automatic) |
| lens looks | `MotionBlur x y`, `RgbSplit px angle`, `Defocus k bright`, `Grain`, `ZoomBurst`, `Invert`, `Whip` |

**Text animation**
| Need | Use |
|---|---|
| any animated line | `AnimText d text mode by stagger dur end exit x y align size font color style fill caret` |
| modes | `type` (typewriter, `caret`), `blur`, `rise`, `pop`, `drop`, `flip`, `scramble` (`colors` for a colorful logo build), `stretch`, `slide`, `fade`, `wave`; exits: the same or `backspace` |
| new word on top pushes the old ones down, blurred | `WordStack lines=[[at, text]]` |
| status lines replacing each other, neon line with progress bar | `CycleText items glow bar` |
| colored word tiles popping in | `WordTiles words settle` |
| two-tone label pair | `PillPair top bottom x y align` |
| title in a drawn selection box | `BoxTitle text small` |
| highlighter, drawn line or doodle, counting number | `Marker`, `DrawPath path`, `Counter to` |
| giant word behind person, letters dropping, 3D-like word | `HeroWord select`, `DropWord`, `DeepWord` |
| curved or arced words, rising striped word, tape labels | `CurvedWord`, `ArcText`, `StripeWord`, `Label fly dir` |
| glowing title, handwritten line | `GlowTitle reveal`, `ScriptLine` |

**Person, sets, graphics**
| Need | Use |
|---|---|
| person on a new background, words behind them | `Layered track backdrop behind` |
| original room | `Footage track` (always pass `track`) |
| word-wall studio, dim room | `WordWall words`, `DimRoom` |
| opening white silhouette | `FlashIn` |
| retro TV, square on the head, floating photos, star sticker | `TvScene`, `HeadFrame`, `PhotoCards`, `StarSticker` |
| video shrinking into a card, orbit, wall of pictures, frame breakout | `InsetCard`, `Orbit`, `CardWall`, `FrameBreak` |

**The user's product images** (after `images.py`; `work/images.json` lists sizes and shapes)
| Need | Use |
|---|---|
| one image with entrance, slow push, float, caption | `Product d src look=card|float|phone|bare enter=pop|rise|left|right|spin|blur|flip label shine end` |
| several images arriving as a fan | `ProductFan d items=[{src,label}] look` |

**Interface and motion design (ads, product videos, faceless videos)**
| Need | Use |
|---|---|
| chat or prompt box typing, slash menu, chips, send | `PromptBox cmd text typeAt cps chips menu thumb sendAt` |
| status pill, notification card, floating glass panel | `Toast spinner`, `Notice`, `Glass rows tilt` |
| phone mockup, editor timeline, mouse pointer | `Phone`, `Timeline clips`, `Cursor keys clicks` |
| 3D ring of cards, particles (burst, rain pile, float) | `CardRing items`, `Particles kind shape depth` |
| flashing color backgrounds, light rays | `Strobe`, `Rays` |
| clean light background, dark grid, end card, icon pop | `SoftBg`, `GridBg`, `EndCard lines`, `IconPop` |

These are starting points. Match the reference's colors, sizes and timing through props, and write
new components in `work/src` for anything else. Helpers: `ip`, `sp`, `keyAt`, `EASE`, `out`, `rnd`,
`fit`, `upper`, `headAt`, `project`, `useSize`, `TextLayer`; fonts `COND`, `SANS`, `SERIF`, `SCRIPT`.
Generic looks only: never redraw another company's logo, product name or exact interface.

## Music and sound
`soundtrack.py` mixes the voice, music and interface sounds. `events.json` keys are listed at the top
of the script: `style` (`warm`, `drive`, `tech`) and `bpm` for the original music, or `music_file` for
a track the user owns; `pop`, `blip`, `check`, `whoosh`, `typing`, `chime`, `hit`, `riser` at the
moments they happen on screen. With an audio file from the user pass `work/public/voice.wav` (made by `voice.py`) as the voice. Pass `none` instead of the voice file for a video without speech.

## HyperFrames (installed alongside)
For HTML-based motion graphics: `<py> <skill>/scripts/run.py npx --no-install hyperframes@0.10.10 --help` inside
`~/.style-copy/remotion`.
