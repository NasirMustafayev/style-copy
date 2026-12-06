// Camera moves and lens effects. They wrap whole scenes.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EaseName, FPS, keyAt, rnd, useSize} from './kit';

/** [time, scale, x offset px, y offset px, rotation deg] */
export type CamKey = [number, number, number?, number?, number?];
const at = (t: number, keys: CamKey[], ease: EaseName) => ({
  s: keyAt(t, keys.map((k) => [k[0], k[1]]), ease),
  x: keyAt(t, keys.map((k) => [k[0], k[2] ?? 0]), ease),
  y: keyAt(t, keys.map((k) => [k[0], k[3] ?? 0]), ease),
  r: keyAt(t, keys.map((k) => [k[0], k[4] ?? 0]), ease),
});

/**
 * Keyframed camera: slow push-ins, snap punch-ins, pans, rolls. Fast moves get motion blur by
 * themselves (directional for pans, radial-looking for zooms). shake = handheld wobble in px.
 * Example punch-in at 3.2 s: keys={[[3.1, 1], [3.25, 1.35], [4.5, 1.42]]} ease="snap"
 * o = the point the zoom goes into (for example the face: [h.x, h.eyes]).
 */
export const Cam: React.FC<{t: number; keys: CamKey[]; ease?: EaseName; o?: [number, number]; shake?: number; blur?: number; children: React.ReactNode}> = ({t, keys, ease = 'smooth', o, shake = 0, blur = 1, children}) => {
  const {w, h} = useSize();
  const a = at(t, keys, ease);
  const b = at(t + 1 / FPS, keys, ease);
  const zoomSpeed = Math.abs(b.s - a.s) * Math.max(w, h) * 0.5;
  const panX = Math.abs(b.x - a.x) + Math.abs(b.r - a.r) * 12;
  const panY = Math.abs(b.y - a.y);
  const f = Math.round(t * FPS);
  const wob = shake ? [Math.sin(f * 0.37) * shake + (rnd(f) - 0.5) * shake * 0.3, Math.cos(f * 0.29) * shake * 0.8] : [0, 0];
  const origin = o ?? [w / 2, h / 2];
  const transform = `translate(${a.x + wob[0]}px, ${a.y + wob[1]}px) scale(${a.s}) rotate(${a.r}deg)`;
  const bx = Math.min(40, panX * 0.45 * blur);
  const by = Math.min(40, panY * 0.45 * blur);
  const bz = Math.min(26, zoomSpeed * 0.12 * blur);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <MotionBlur x={bx + bz * 0.6} y={by + bz * 0.6}>
        <AbsoluteFill style={{transform, transformOrigin: `${origin[0]}px ${origin[1]}px`}}>{children}</AbsoluteFill>
        {bz > 3 && [1, 2].map((i) => (
          <AbsoluteFill key={i} style={{transform: `${transform} scale(${1 + i * bz * 0.004})`, transformOrigin: `${origin[0]}px ${origin[1]}px`, opacity: 0.28}}>{children}</AbsoluteFill>
        ))}
      </MotionBlur>
    </AbsoluteFill>
  );
};

/** directional blur (x and y in px). CSS blur() cannot blur in one direction; this uses an SVG filter. */
export const MotionBlur: React.FC<{x?: number; y?: number; children: React.ReactNode}> = ({x = 0, y = 0, children}) => {
  const rx = Math.round(x);
  const ry = Math.round(y);
  if (rx < 1 && ry < 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const id = `mb-${rx}-${ry}`;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${rx / 2} ${ry / 2}`} /></filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** chromatic aberration: red and blue copies pushed apart by px (angle in degrees) */
export const RgbSplit: React.FC<{px: number; angle?: number; children: React.ReactNode}> = ({px, angle = 0, children}) => {
  const p = Math.round(px);
  if (p < 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const dx = Math.round(Math.cos((angle * Math.PI) / 180) * p);
  const dy = Math.round(Math.sin((angle * Math.PI) / 180) * p);
  const id = `rgb-${dx}-${dy}`;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r0" />
          <feOffset in="r0" dx={-dx} dy={-dy} result="r" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b0" />
          <feOffset in="b0" dx={dx} dy={dy} result="b" />
          <feBlend in="r" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** lens defocus with optional over-exposure (bright = 0..1), e.g. the soft blown-out look between shots */
export const Defocus: React.FC<{k: number; bright?: number; children: React.ReactNode}> = ({k, bright = 0, children}) => (
  <AbsoluteFill style={{filter: k > 0.005 ? `blur(${k * 28}px) brightness(${1 + bright * k * 1.6}) saturate(${1 - k * 0.3})` : undefined, transform: k > 0.005 ? `scale(${1 + k * 0.05})` : undefined}}>{children}</AbsoluteFill>
);

/** film grain and optional scanlines on top of everything */
export const Grain: React.FC<{t: number; amount?: number; lines?: boolean}> = ({t, amount = 0.08, lines}) => {
  const f = Math.round(t * FPS);
  const seed = f % 7;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', opacity: amount, mixBlendMode: 'overlay'}}>
        <filter id={`grain-${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} /></filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
      {lines ? <AbsoluteFill style={{background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 3px, rgba(0,0,0,.22) 3px 5px)'}} /> : null}
    </AbsoluteFill>
  );
};
