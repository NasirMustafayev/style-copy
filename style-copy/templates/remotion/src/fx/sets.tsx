// Footage, cutout person, backdrops and basic scene layering.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {COND, H, SERIF, Track, W, faceMaskOn, fit, headAt, rnd} from './kit';

export const Box: React.FC<{children: React.ReactNode; s?: number; o?: [number, number]; style?: React.CSSProperties}> = ({children, s = 1, o = [540, 900], style}) => (
  <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${o[0]}px ${o[1]}px`, ...style}}>{children}</AbsoluteFill>
);

const FaceMark: React.FC<{track?: Track}> = ({track}) => {
  const f = useCurrentFrame();
  if (!track || !faceMaskOn()) return null;
  const h = headAt(track, f);
  return <div style={{position: 'absolute', left: h.x - h.w * 0.36, top: h.top + h.w * 0.42, width: h.w * 0.72, height: h.w * 1.05, borderRadius: '50%', background: '#00ff00'}} />;
};

const video: React.CSSProperties = {width: W, height: H, objectFit: 'cover'};
/** the user's original shot */
export const Footage: React.FC<{track?: Track; filter?: string; src?: string}> = ({track, filter, src = 'user.mp4'}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{filter}}><OffthreadVideo src={staticFile(src)} muted style={video} /></AbsoluteFill>
    <FaceMark track={track} />
  </AbsoluteFill>
);
/** the cut-out person (person.webm from segment.py) */
export const Person: React.FC<{track?: Track; filter?: string; src?: string}> = ({track, filter, src = 'person.webm'}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{filter: `${filter ?? ''} drop-shadow(0 8px 26px rgba(30,14,4,.45))`}}><OffthreadVideo src={staticFile(src)} muted transparent style={video} /></AbsoluteFill>
    <FaceMark track={track} />
  </AbsoluteFill>
);

export const GRADE = 'brightness(.94) contrast(1.08) saturate(1.1) sepia(.1)';

export const Vignette: React.FC<{k?: number}> = ({k = 1}) => (
  <AbsoluteFill style={{opacity: k, boxShadow: 'inset 0 0 300px 60px rgba(25,10,2,.6)', background: 'linear-gradient(180deg, rgba(0,0,0,.12), transparent 25%, transparent 68%, rgba(10,4,0,.5))'}} />
);

/* x, y, max width, size, rotation, color, serif */
const SLOTS: [number, number, number, number, number, string, boolean][] = [
  [20, 40, 1040, 170, 0, '#14232e', false],
  [220, 285, 700, 112, 0, '#2a3a44', true],
  [215, 415, 760, 250, 0, '#12384a', false],
  [225, 700, 740, 205, 0, '#1d4d63', true],
  [200, 945, 820, 190, 0, '#1f6076', false],
  [-410, 640, 960, 130, -90, '#2b2b2b', true],
  [560, 640, 960, 122, 90, '#244150', true],
  [-20, 1200, 560, 170, 0, '#2a2622', true],
  [610, 1215, 480, 160, 0, '#1f5266', false],
  [180, 1450, 720, 140, 0, '#33302c', false],
];
/** painted wall of big words. Use your own words from the user's speech, never the reference's wall. */
export const WordWall: React.FC<{words: string[]; background?: string}> = ({words, background = 'linear-gradient(180deg,#8d8580 0%,#a99c93 13%,#f8ddb6 14%,#f2cfae 31%,#9fb4bd 32%,#d8b9a2 52%,#5c93a6 70%,#35525c 100%)'}) => (
  <AbsoluteFill style={{background}}>
    <AbsoluteFill style={{filter: 'blur(2.5px)', opacity: 0.93}}>
      {SLOTS.map(([x, y, max, size, r, color, serif], i) => {
        const s = words[i % words.length];
        const family = serif ? SERIF : COND;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: max, textAlign: 'center', fontFamily: family, fontWeight: 700, fontSize: fit(s, max, size, family), color, whiteSpace: 'nowrap', transform: `rotate(${r}deg)`, lineHeight: 1.1}}>{s}</div>;
      })}
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(900px 1100px at 0% 40%, rgba(255,190,130,.55), transparent 70%), linear-gradient(90deg, transparent 55%, rgba(20,70,95,.42))'}} />
  </AbsoluteFill>
);

/** dim warm room with shelves and a lamp */
export const DimRoom: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(100deg,#140c08 0%,#2b1a10 55%,#6a4527 88%,#2a1a10 100%)'}}>
    <AbsoluteFill style={{filter: 'blur(14px)'}}>
      {[180, 420, 660].map((y) => <div key={y} style={{position: 'absolute', left: -20, top: y, width: 470, height: 20, background: '#4a2f1d'}} />)}
      {Array.from({length: 22}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 10 + (i % 8) * 56, top: [180, 420, 660][Math.floor(i / 8)] - 60 - rnd(i) * 90, width: 26 + rnd(i, 2) * 22, height: 60 + rnd(i) * 90, background: `hsl(${20 + rnd(i, 3) * 20},35%,${9 + rnd(i, 4) * 15}%)`}} />
      ))}
      <div style={{position: 'absolute', left: 175, top: 960, width: 70, height: 70, borderRadius: 40, background: '#ffb45a', boxShadow: '0 0 90px 45px rgba(255,150,60,.55)'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/** backdrop, graphics behind the person, the person, vignette. Without a backdrop the original room is kept. */
export const Layered: React.FC<{track: Track; backdrop?: React.ReactNode; behind?: React.ReactNode; s?: number; o?: [number, number]; filter?: string}> = ({track, backdrop, behind, s = 1, o, filter = GRADE}) => (
  <>
    <Box s={1 + (s - 1) * (backdrop ? 0.7 : 1)} o={o}>{backdrop ?? <Footage filter={filter} />}</Box>
    {behind}
    <Box s={s} o={o}><Person track={track} filter={filter} /></Box>
    <Vignette />
  </>
);
