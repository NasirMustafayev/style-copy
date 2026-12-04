// Transitions.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defocus, MotionBlur, RgbSplit} from './camera';
import {EASE, FPS, Track, ip, out, rnd, useSize} from './kit';
import {Box, GRADE, Person, Vignette} from './sets';

/** opening flash: white silhouette of the person with a radial blur that settles. Use for the first 0.5 s. */
export const FlashIn: React.FC<{track: Track; backdrop: React.ReactNode}> = ({track, backdrop}) => {
  const f = useCurrentFrame();
  const white = f < 3 || f === 5 || f === 6;
  const filter = white ? 'brightness(0) invert(1) opacity(.92)' : f < 14 ? `brightness(${f < 7 ? 0.22 : ip(f, [7, 14], [0.18, 0.9])}) saturate(1.2)` : GRADE;
  const blur = ip(f, [0, 9], [1, 0], out);
  return (
    <>
      <Box s={1 + 0.22 * blur}>
        {backdrop}
        {blur > 0.02 && [1, 2, 3, 4].map((i) => <Box key={i} s={1 + i * 0.045 * blur} style={{opacity: 0.32}}>{backdrop}</Box>)}
      </Box>
      <Box s={1 + 0.24 * blur}>
        <Person track={track} filter={filter} />
        {blur > 0.15 && [1, 2].map((i) => <Box key={i} s={1 + i * 0.06 * blur} style={{opacity: 0.3}}><Person filter={filter} /></Box>)}
      </Box>
      <Vignette />
    </>
  );
};

/** bright zoom-blur burst around a cut: k goes 0 -> 1 -> 0, e.g. ip(t, [c - .15, c, c + .2], [0, 1, 0]) */
export const ZoomBurst: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{filter: k ? `blur(${k * 9}px) brightness(${1 + k * 0.9})` : undefined, transform: `scale(${1 + k * 0.25})`}}>{children}</AbsoluteFill>
    {k > 0.05 && [1, 2, 3].map((i) => <AbsoluteFill key={i} style={{opacity: 0.3 * k, transform: `scale(${1.25 + i * 0.13 * k})`, filter: `blur(${i * 5}px) brightness(1.6)`}}>{children}</AbsoluteFill>)}
  </AbsoluteFill>
);

/** 2-3 inverted black and white frames right before a hard cut */
export const Invert: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => (
  <AbsoluteFill style={{filter: on ? 'invert(1) grayscale(1) brightness(1.15)' : undefined}}>{children}</AbsoluteFill>
);

/** whip: the incoming shot slides in with heavy blur. d = seconds since the cut. */
export const Whip: React.FC<{d: number; dir?: 1 | -1; children: React.ReactNode}> = ({d, dir = 1, children}) => {
  const k = ip(d, [0, 0.28], [1, 0], out);
  return <AbsoluteFill style={{transform: `translateX(${k * dir * 420}px) scale(${1 + k * 0.12})`, filter: k > 0.01 ? `blur(${k * 22}px)` : undefined}}>{children}</AbsoluteFill>;
};

/* ---------- shot list with transitions ---------- */

export type Cut = 'cut' | 'flash' | 'zoom' | 'blur' | 'whip' | 'whipLeft' | 'whipUp' | 'glitch' | 'push' | 'pushUp' | 'shrink' | 'invert' | 'dip' | 'dipWhite' | 'spin';
/** at = start time; node(d) draws the shot, d = seconds since it started; cut = how it enters; len = transition length */
export type Shot = {at: number; node: (d: number) => React.ReactNode; cut?: Cut; len?: number};

const LEN: Record<Cut, number> = {cut: 0, flash: 0.3, zoom: 0.32, blur: 0.5, whip: 0.3, whipLeft: 0.3, whipUp: 0.3, glitch: 0.24, push: 0.42, pushUp: 0.42, shrink: 0.6, invert: 0.1, dip: 0.4, dipWhite: 0.3, spin: 0.36};

/**
 * Plays shots in order and blends each one into the next with its transition, centred on its start time.
 *  flash   blown-out white blur (talking-head reels)      zoom    zoom-blur burst through the cut
 *  blur    defocus dissolve                              whip*   fast pan with motion blur
 *  glitch  RGB split, slices and noise                   push*   new shot pushes the old one off (UI ads)
 *  shrink  old shot shrinks into a card, new one grows   invert  inverted frames right before a hard cut
 *  dip / dipWhite  through black or white                spin    rotation with blur
 */
export const Shots: React.FC<{t: number; shots: Shot[]}> = ({t, shots}) => {
  const {w, h} = useSize();
  const list = [...shots].sort((a, b) => a.at - b.at);
  let i = list.length - 1;
  while (i > 0 && list[i].at > t) i--;
  const cur = list[i];
  const next = list[i + 1];
  const lenOf = (s?: Shot) => (s ? s.len ?? LEN[s.cut ?? 'cut'] : 0);
  // inside the second half of the transition into cur, or the first half of the transition into next
  let a = cur, b = next, k = -1;
  if (next && t > next.at - lenOf(next) / 2) k = (t - (next.at - lenOf(next) / 2)) / Math.max(1e-6, lenOf(next));
  else if (i > 0 && t < cur.at + lenOf(cur) / 2) {
    a = list[i - 1];
    b = cur;
    k = (t - (cur.at - lenOf(cur) / 2)) / Math.max(1e-6, lenOf(cur));
  }
  if (k < 0 || !b) return <AbsoluteFill>{cur.node(Math.max(0, t - cur.at))}</AbsoluteFill>;
  const A = a.node(Math.max(0, t - a.at));
  const B = b.node(Math.max(0, t - b.at));
  return <Blend kind={b.cut ?? 'cut'} k={Math.min(1, Math.max(0, k))} a={A} b={B} w={w} h={h} t={t} />;
};

const Fill: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => <AbsoluteFill style={style}>{children}</AbsoluteFill>;

const Blend: React.FC<{kind: Cut; k: number; a: React.ReactNode; b: React.ReactNode; w: number; h: number; t: number}> = ({kind, k, a, b, w, h, t}) => {
  const first = k < 0.5;
  const m = first ? k * 2 : (1 - k) * 2; // 0 -> 1 at the cut -> 0
  const e = out(k);
  switch (kind) {
    case 'flash':
      return <Defocus k={m * 0.8} bright={1.4}>{first ? a : b}</Defocus>;
    case 'zoom':
      return <ZoomBurst k={m}>{first ? a : b}</ZoomBurst>;
    case 'blur':
      return (
        <>
          <Defocus k={Math.min(1, k * 1.6)} bright={0.25}>{a}</Defocus>
          <Fill style={{opacity: ip(k, [0.25, 0.75], [0, 1])}}><Defocus k={Math.min(1, (1 - k) * 1.6)} bright={0.25}>{b}</Defocus></Fill>
        </>
      );
    case 'whip':
    case 'whipLeft':
    case 'whipUp': {
      const dir = kind === 'whipLeft' ? 1 : -1;
      const vert = kind === 'whipUp';
      const span = vert ? h : w;
      const move = (x: number) => (vert ? `translateY(${x}px)` : `translateX(${x}px)`);
      const blur = m * 60;
      return (
        <MotionBlur x={vert ? 0 : blur} y={vert ? blur : 0}>
          <Fill style={{transform: move(dir * EASE.snap(k) * span)}}>{a}</Fill>
          <Fill style={{transform: move(dir * (EASE.snap(k) - 1) * span)}}>{b}</Fill>
        </MotionBlur>
      );
    }
    case 'glitch': {
      const f = Math.round(t * FPS);
      const src = first ? a : b;
      return (
        <RgbSplit px={m * 26} angle={rnd(f) * 30}>
          <Fill style={{transform: `translateX(${(rnd(f, 2) - 0.5) * 60 * m}px)`}}>{src}</Fill>
          {[0, 1, 2].map((j) => {
            const y = rnd(f, j + 3) * h;
            const hh = 20 + rnd(f, j + 6) * 120;
            return <Fill key={j} style={{clipPath: `inset(${y}px 0 ${Math.max(0, h - y - hh)}px 0)`, transform: `translateX(${(rnd(f, j + 9) - 0.5) * 240 * m}px)`}}>{src}</Fill>;
          })}
          {m > 0.7 && <Fill style={{background: 'white', opacity: 0.25, mixBlendMode: 'difference'}}>{null}</Fill>}
        </RgbSplit>
      );
    }
    case 'push':
    case 'pushUp': {
      const p = EASE.snap(k);
      const tr = (x: number) => (kind === 'pushUp' ? `translateY(${x * h}px)` : `translateX(${x * w}px)`);
      return (
        <MotionBlur x={kind === 'push' ? m * 18 : 0} y={kind === 'pushUp' ? m * 18 : 0}>
          <Fill style={{transform: tr(-p)}}>{a}</Fill>
          <Fill style={{transform: tr(1 - p)}}>{b}</Fill>
        </MotionBlur>
      );
    }
    case 'shrink': {
      const card = (s: number, child: React.ReactNode, o = 1) => (
        <Fill style={{transform: `scale(${s})`, borderRadius: 60 * (1 - s) / 0.45, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,.35)', opacity: o}}>{child}</Fill>
      );
      return (
        <Fill style={{background: '#f4f3f6'}}>
          {first ? card(1 - 0.45 * EASE.smooth(k * 2), a) : card(0.55 + 0.45 * EASE.smooth((k - 0.5) * 2), b)}
        </Fill>
      );
    }
    case 'invert':
      return first ? <Invert on>{a}</Invert> : <>{b}</>;
    case 'dip':
    case 'dipWhite':
      return (
        <>
          {first ? a : b}
          <Fill style={{background: kind === 'dip' ? 'black' : 'white', opacity: m}}>{null}</Fill>
        </>
      );
    case 'spin': {
      const r = first ? EASE.snap(k * 2) * 70 : (EASE.snap(k * 2 - 1) - 1) * 70;
      return <Fill style={{transform: `rotate(${r}deg) scale(${1 + m * 0.5})`, filter: `blur(${m * 16}px)`}}>{first ? a : b}</Fill>;
    }
    default:
      return <>{e < 0.5 ? a : b}</>;
  }
};
