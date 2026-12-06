// The user's own images: product photos, screenshots, logo (prepared by scripts/images.py).
import React from 'react';
import {Img, staticFile} from 'remotion';
import {EASE, SANS, TextLayer, ip, sp, useSize} from './kit';

export type Enter = 'pop' | 'rise' | 'left' | 'right' | 'spin' | 'blur' | 'flip';

/**
 * One image, centred on (x, y), fitted inside width x height without cropping.
 * look: card (white frame and shadow), float (cut-out with a soft shadow; for transparent pictures
 * and logos), phone (a screenshot inside a plain phone), bare. zoom = slow push over `over` seconds;
 * bob = gentle floating; end = time it leaves; label = caption pill under it.
 */
export const Product: React.FC<{d: number; src: string; x?: number; y?: number; width?: number; height?: number; look?: 'card' | 'float' | 'phone' | 'bare'; enter?: Enter; tilt?: number; zoom?: number; over?: number; bob?: boolean; shine?: boolean; label?: string; end?: number; ratio?: number}> = ({d, src, x, y, width, height, look = 'card', enter = 'pop', tilt = 0, zoom = 0.06, over = 3, bob = true, shine, label, end, ratio = 9 / 19.5}) => {
  const {w, h} = useSize();
  if (d < 0) return null;
  const p = enter === 'pop' || enter === 'spin' ? sp(d, 11, 150) : EASE.snap(ip(d, [0, 0.5], [0, 1]));
  const q = end === undefined ? 0 : EASE.snap(ip(d, [end, end + 0.3], [0, 1]));
  if (q >= 1) return null;
  const bw = width ?? w * 0.62;
  const bh = height ?? (look === 'phone' ? bw / ratio : Math.min(h * 0.6, bw * 1.25));
  const k = 1 - p;
  const move: Record<Enter, string> = {
    pop: `scale(${p})`,
    rise: `translateY(${k * h * 0.4}px)`,
    left: `translateX(${-k * w}px)`,
    right: `translateX(${k * w}px)`,
    spin: `scale(${p}) rotate(${k * -140}deg)`,
    blur: `scale(${1 + k * 0.25})`,
    flip: `perspective(1600px) rotateY(${k * 100}deg)`,
  };
  const float = bob ? Math.sin(d * 2.1) * h * 0.006 : 0;
  const s = (1 + zoom * ip(d, [0, over], [0, 1])) * (1 - q * 0.2);
  const frame: React.CSSProperties = look === 'card' ? {background: 'white', borderRadius: bw * 0.05, padding: bw * 0.025, boxShadow: '0 36px 80px rgba(20,20,50,.28)'}
    : look === 'phone' ? {background: '#111216', borderRadius: bw * 0.16, padding: bw * 0.035, boxShadow: '0 40px 90px rgba(20,20,50,.35)'}
    : {};
  const fitted = look === 'card' || look === 'phone';
  return (
    <TextLayer>
      <div style={{position: 'absolute', left: (x ?? w / 2) - bw / 2, top: (y ?? h / 2) - bh / 2 + float, width: bw, height: bh, opacity: Math.min(1, p * 3) * (1 - q), filter: `blur(${(enter === 'blur' ? k * 30 : k * 8) + q * 14}px)`, transform: `${move[enter]} rotate(${tilt}deg) scale(${s})`}}>
        <div style={{width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: fitted ? 'hidden' : 'visible', position: 'relative', ...frame}}>
          <Img src={staticFile(src)} style={look === 'phone' ? {width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', borderRadius: bw * 0.125} : {width: '100%', height: '100%', objectFit: 'contain', borderRadius: look === 'card' ? bw * 0.032 : 0, filter: look === 'float' ? 'drop-shadow(0 30px 36px rgba(10,10,30,.35))' : undefined}} />
          {shine && fitted ? <div style={{position: 'absolute', top: '-20%', bottom: '-20%', width: '22%', left: `${ip(d, [0.45, 1.25], [-40, 130])}%`, transform: 'rotate(14deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)'}} /> : null}
        </div>
        {label ? <div style={{position: 'absolute', left: '50%', top: '100%', marginTop: bw * 0.05, transform: `translateX(-50%) scale(${sp(d - 0.25, 12, 180)})`, background: 'white', color: '#17171d', fontFamily: SANS, fontWeight: 700, fontSize: Math.max(34, bw * 0.075), padding: `${bw * 0.022}px ${bw * 0.055}px`, borderRadius: 999, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,.2)'}}>{label}</div> : null}
      </div>
    </TextLayer>
  );
};

/** several images arriving one after another, in a fan around the centre */
export const ProductFan: React.FC<{d: number; items: {src: string; label?: string}[]; y?: number; width?: number; look?: 'card' | 'phone' | 'float'; stagger?: number; spread?: number}> = ({d, items, y, width, look = 'card', stagger = 0.18, spread}) => {
  const {w, h} = useSize();
  const n = items.length;
  const bw = width ?? Math.min(w / (n * 0.8 + 0.5), h * 0.28);
  const gap = spread ?? Math.min(bw * 0.86, (w * 0.92 - bw) / Math.max(1, n - 1));
  const mid = (n - 1) / 2;
  return (
    <>
      {items.map((it, i) => (
        <Product key={i} d={d - i * stagger} src={it.src} label={it.label} look={look} enter="rise" width={bw} x={w / 2 + (i - mid) * gap} y={(y ?? h / 2) + Math.abs(i - mid) * h * 0.018} tilt={(i - mid) * 5} />
      ))}
    </>
  );
};
