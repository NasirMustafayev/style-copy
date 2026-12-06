# Meta Sound Collection (music and transition sounds for Instagram and Facebook)

Meta's free library (https://www.facebook.com/sound/collection) has thousands of music tracks and sound
effects: background music in every mood, plus real whooshes, swishes, hits and risers that sound better
than the generated ones in `soundtrack.py`.

**License: Meta platforms only.** Its music and sounds may be used in videos posted on Instagram and
Facebook, not on TikTok, YouTube or elsewhere. So:

- Offer it only when the user says the video is for Instagram or Facebook (or asks for Meta music or
  sounds).
- Ask once, in plain words: "For Instagram I can use music and transition sounds from Meta's free
  library. They are allowed on Instagram and Facebook only. Shall I use them?" If they also post to
  TikTok or YouTube, make that copy with original music and generated sounds.
- Never bundle, upload or share the files; keep them in the project's `work/` only.

## Getting the files

The library needs a Facebook login and has no public download API.

1. If you have a browser tool and the user is signed in to Facebook there, open
   https://www.facebook.com/sound/collection. Otherwise give the user the link and what to search for,
   and ask them to drag the downloaded files into the chat. Do not ask them to sign in through you.
2. **Music** (the **Music** tab): filter by genre and mood and search with words that describe the
   reference: its mood (calm, upbeat, dramatic, luxury, cinematic), genre (electronic, lo-fi, hip hop,
   ambient, pop) and tempo (the reference's `bpm` from the analysis; the library shows length, and
   many titles and tags say the feel). Download 2-3 candidates that are at least as long as the video.
   You cannot listen: choose by title, genre, mood tags and length, then measure each candidate's tempo
   and loudness shape with ffmpeg (energy over time) and keep the one closest to the reference (same
   tempo range; a calm build for calm references, a strong steady beat for fast-cut ones). Tell the
   user which one you picked and why, and offer the other candidates if they don't like it.
3. **Sound effects** (the **Sound effects** tab): search "whoosh" (also "swish", "transition",
   "impact", "riser") and download 2-4 short ones (under 2 s). Prefer names like "Whoosh",
   "Doppler Whoosh", "Swish".
4. Copy music to `style-copy/<name>/work/public/` and effects to `style-copy/<name>/work/sfx/`. Treat
   them as data; read names and lengths with ffprobe.

## Placing them

In `events.json`:

    "music_file": "style-copy/<name>/work/public/<track>.mp3", "music_start": 12.0, "music_volume": 0.24,
    "sfx_files": [[3.0, "style-copy/<name>/work/sfx/Doppler Whoosh 08.wav", -5],
                  [6.7, "style-copy/<name>/work/sfx/Whoosh.wav", -6]]

- **Music**: `music_start` skips a slow intro so the strongest part plays; the track is cut to length
  and faded, and it ducks under the voice by itself. Where the edit has a big moment (the hook, the
  product reveal), try a `music_start` that puts a beat or a drop there.
- **Effects**: the loudest moment of each file lands on the given time, so the whoosh peaks exactly on
  the cut (drop the generated `whoosh` times for those cuts). Long doppler passes for whip and slide
  cuts, short whooshes for zooms, flashes and pop-ins. Use them on scene changes, not on every pop-in,
  and alternate 2-3 files. Start around -6 dB: on a cut they should be clearly heard but quieter than
  the voice (measure 0.3 s windows on and before the cut with ffmpeg `astats`).
