// Shared helpers. Layout is 1080x1920; times are seconds.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, getInputProps, interpolate, spring, useVideoConfig} from 'remotion';

/** default vertical canvas; the older set pieces are laid out for it. New components read useSize(). */
export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** the composition's real size (Reel.tsx exports SIZE; 1920x1080 for horizontal references) */
export const useSize = () => {
  const {width, height} = useVideoConfig();
  return {w: width, h: height, vertical: height > width};
};

/** easings by name: smooth (camera drift), snap (punch-in), out, back (overshoot), linear */
export const EASE = {
  smooth: Easing.inOut(Easing.cubic),
  snap: Easing.bezier(0.75, 0, 0.12, 1),
  out: Easing.out(Easing.cubic),
  back: Easing.out(Easing.back(1.7)),
  linear: (x: number) => x,
};
export type EaseName = keyof typeof EASE;
/** value at t on keyframes [[time, value], ...] */
export const keyAt = (t: number, keys: [number, number][], ease: EaseName = 'smooth') => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * EASE[ease]((t - t0) / Math.max(1e-6, t1 - t0));
  }
  return keys[keys.length - 1][1];
};

export const COND = '"Oswald", sans-serif';
export const SANS = '"Inter", sans-serif';
export const SERIF = '"Noto Serif", serif';
export const SCRIPT = '"Marck Script", "Caveat", cursive';
/** the computer's own emoji font; the bundled one renders blank in Remotion's browser, so it is only a last resort */
export const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const ip = (t: number, a: number[], b: number[], easing?: (n: number) => number) => interpolate(t, a, b, {...clamp, easing});
export const out = Easing.out(Easing.cubic);
export const into = Easing.in(Easing.cubic);
/** spring that starts d seconds ago (0 before it starts) */
export const sp = (d: number, damping = 13, stiffness = 180) => (d <= 0 ? 0 : spring({frame: Math.round(d * FPS), fps: FPS, config: {damping, stiffness, mass: 0.7}}));
export const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Uppercase for the spoken language: Azerbaijani and Turkish need i -> İ. Never use toUpperCase(). */
export const upper = (s: string, lang = 'az') => s.toLocaleUpperCase(lang);

const SAMPLE = 'AaƏəİıŞşÇçĞğÖöÜü Жж 0123';
/** Wait for the bundled fonts. Render nothing until it returns true. */
export const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['700 100px "Oswald"', '300 100px "Inter"', '800 100px "Inter"', '700 100px "Noto Serif"', '400 100px "Marck Script"', '700 100px "Caveat"'].map((f) => document.fonts.load(f, SAMPLE)))
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};

/** Largest font size (up to max) at which the text fits maxWidth. */
export const fit = (text: string, maxWidth: number, max: number, family = COND, weight = 700) => {
  const c = document.createElement('canvas').getContext('2d')!;
  c.font = `${weight} 100px ${family}`;
  return Math.min(max, Math.floor((maxWidth / Math.max(1, c.measureText(text).width)) * 100));
};

/* quality-check switches, set by scripts/qa.py */
const flags = () => getInputProps() as {hideText?: boolean; faceMask?: boolean};
export const faceMaskOn = () => Boolean(flags().faceMask);

/** Every piece of on-screen text or sticker goes inside this, so qa.py can check it stays off the face. */
export const TextLayer: React.FC<{children: React.ReactNode}> = ({children}) =>
  flags().hideText || flags().faceMask ? null : <AbsoluteFill>{children}</AbsoluteFill>;

/** head.json from scripts/head.py: per frame [centre x, top of head y, head width] in 1080x1920 pixels */
export type Track = number[][];
export const headAt = (track: Track, f: number) => {
  const [x, top, w] = track[Math.max(0, Math.min(f, track.length - 1))];
  return {x, top, w, eyes: top + w * 0.62, chin: top + w * 1.4};
};
/** where a footage point lands after <Box s={s} o={[ox, oy]}> */
export const project = (x: number, y: number, s: number, o: [number, number] = [540, 900]) => [o[0] + (x - o[0]) * s, o[1] + (y - o[1]) * s] as const;
