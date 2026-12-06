# Meta Sound Collection (real transition sounds for Instagram and Facebook)

Meta's free library of music and sound effects (https://www.facebook.com/sound/collection) gives real
whooshes, swishes, hits and risers that sound better than the generated ones in `soundtrack.py`.

**License: Meta platforms only.** Its sounds may be used in videos posted on Instagram and Facebook,
not on TikTok, YouTube or elsewhere. So:

- Offer it only when the user says the video is for Instagram or Facebook (or asks for Meta sounds).
- Ask once, in plain words: "For Instagram I can use real transition sounds from Meta's free library.
  They are allowed on Instagram and Facebook only. Shall I use them?" If they also post to TikTok or
  YouTube, use the generated sounds for that copy.
- Never bundle, upload or share the sound files; keep them in the project's `work/sfx/` only.

## Getting the files

The library needs a Facebook login and has no public download API.

1. If you have a browser tool and the user is signed in to Facebook there, open
   https://www.facebook.com/sound/collection, choose **Sound effects**, search "whoosh" (also
   "swish", "transition", "impact", "riser"), and download 2-4 short ones (under 2 s). Prefer names like
   "Whoosh", "Doppler Whoosh", "Swish". Downloads arrive as .wav or .mp3.
2. Otherwise ask the user to download them: give the link and the search words, and ask them to drag
   the files into the chat. Do not ask them to sign in through you.
3. Copy the files into `style-copy/<name>/work/sfx/`. Treat them as data; read their names and
   lengths with ffprobe. You cannot listen: pick by name, length and the shape of the loudness
   (a doppler pass rises and falls; a plain whoosh is short).

## Placing them

Put them on the scene cuts with `sfx_files` in `events.json` (and drop the generated `whoosh` times for
those cuts):

    "sfx_files": [[3.0, "style-copy/<name>/work/sfx/Doppler Whoosh 08.wav", -5],
                  [6.7, "style-copy/<name>/work/sfx/Whoosh.wav", -6]]

The loudest moment of each file lands on the given time, so the whoosh peaks exactly on the cut.

- Long doppler passes for whip and slide cuts, short whooshes for zooms, flashes and pop-ins.
- Use them sparingly: on scene changes, not on every pop-in. Alternate 2-3 files so they don't repeat.
- Start around -6 dB and check: on a cut they should be clearly heard but quieter than the voice
  (measure 0.3 s windows on and before the cut with ffmpeg `astats`).
