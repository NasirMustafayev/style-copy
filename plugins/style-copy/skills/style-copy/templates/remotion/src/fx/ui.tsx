// Interface and motion-design pieces for tech ads, product promos and faceless videos.
// Generic look only: never copy another company's logo, product name or exact interface.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {EASE, SANS, TextLayer, fit, ip, rnd, sp, useSize} from './kit';

const card: React.CSSProperties = {background: 'white', borderRadius: 34, boxShadow: '0 30px 80px rgba(30,30,60,.16), 0 4px 14px rgba(30,30,60,.08)'};

/**
 * Chat / prompt input card. The text types itself from typeAt at cps letters per second.
 * cmd = colored command before the text; chips pop in under it; menu = slash-command dropdown with a
 * moving highlight; thumb = image dropped in at thumbAt; sendAt presses the send button.
 * Put it inside <Cam> to zoom on the typing.
 */
export const PromptBox: React.FC<{d: number; x?: number; y?: number; width?: number; scale?: number; cmd?: string; cmdColor?: string; text: string; typeAt?: number; cps?: number; placeholder?: string; footer?: string; chips?: {at: number; text: string; color?: string}[]; menu?: {at: number; until: number; items: string[]; pick?: number}; thumb?: string; thumbAt?: number; sendAt?: number; accent?: string; enter?: number}> = ({d, x, y, width, scale = 1, cmd, cmdColor = '#7fae1d', text, typeAt = 0.3, cps = 22, placeholder = 'Ask anything…', footer, chips = [], menu, thumb, thumbAt = 0, sendAt, accent = '#e0613a', enter = 0.4}) => {
  const {w, h} = useSize();
  const bw = width ?? Math.min(w * 0.86, 1500);
  const tall = h > w;
  const fs = bw * (tall ? 0.062 : 0.042); // a phone screen needs larger type
  const typed = Math.max(0, Math.floor((d - typeAt) * cps));
  const all = (cmd ? cmd + ' ' : '') + text;
  const shown = all.slice(0, typed);
  const cmdShown = cmd ? shown.slice(0, cmd.length) : '';
  const rest = cmd ? shown.slice(cmd.length) : shown;
  const p = EASE.out(ip(d, [0, enter], [0, 1]));
  const pressed = sendAt !== undefined && d > sendAt ? sp(d - sendAt, 9, 260) : 0;
  const hasThumb = thumb && d > thumbAt;
  const tp = hasThumb ? sp(d - thumbAt, 12, 170) : 0;
  const caretOn = Math.floor(d * 2.4) % 2 === 0 || typed < all.length;
  return (
    <TextLayer>
      <div style={{position: 'absolute', left: (x ?? w / 2) - bw / 2, top: (y ?? h / 2) - bw * (tall ? 0.22 : 0.14), width: bw, minHeight: bw * (tall ? 0.44 : 0.28), ...card, padding: bw * 0.035, display: 'flex', gap: bw * 0.03, opacity: p, transform: `scale(${scale * (0.92 + 0.08 * p)}) translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 10}px)`}}>
        {thumb ? (
          <div style={{width: bw * 0.16 * tp, height: bw * 0.16, flexShrink: 0, borderRadius: 18, overflow: 'hidden', background: '#eee', transform: `scale(${tp}) rotate(${(1 - tp) * -12}deg)`}}>
            {hasThumb ? <Img src={staticFile(thumb)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : null}
          </div>
        ) : null}
        <div style={{flex: 1, position: 'relative', fontFamily: SANS, fontSize: fs, lineHeight: 1.35, color: '#1d1d22', paddingBottom: footer ? fs * 1.4 : 0}}>
          <div style={{minHeight: fs * 2.8}}>
            {typed === 0 ? <span style={{color: '#b8b8c0'}}>{placeholder}</span> : null}
            <span style={{color: cmdColor, fontWeight: 600}}>{cmdShown}</span>
            <span style={{fontWeight: 500}}>{rest}</span>
            <span style={{display: 'inline-block', width: 3, height: fs, marginLeft: 3, verticalAlign: '-0.15em', background: '#1d1d22', opacity: caretOn ? 1 : 0}} />
          </div>
          <div style={{display: 'flex', gap: 12, marginTop: fs * 0.4, flexWrap: 'wrap'}}>
            {chips.map((c, i) => {
              const q = sp(d - c.at, 12, 220);
              return q > 0 ? <span key={i} style={{transform: `scale(${q})`, display: 'inline-block', padding: `${fs * 0.12}px ${fs * 0.45}px`, borderRadius: 999, background: c.color ?? 'linear-gradient(90deg,#b04dff,#ff4fd8)', color: 'white', fontWeight: 600, fontSize: fs * 0.62}}>{c.text}</span> : null;
            })}
          </div>
          {footer ? <div style={{position: 'absolute', left: 0, bottom: -fs * 0.2, padding: `${fs * 0.15}px ${fs * 0.5}px`, borderRadius: 999, border: '1.5px solid #e6e6ea', fontSize: fs * 0.62, color: '#55555e'}}>{footer}</div> : null}
          {menu && d > menu.at && d < menu.until ? (
            <div style={{position: 'absolute', left: fs * 2.6, top: fs * 1.4, width: bw * 0.36, ...card, borderRadius: 18, padding: 10, fontSize: fs * 0.62, transform: `scale(${sp(d - menu.at, 13, 240)})`, transformOrigin: 'top left'}}>
              {menu.items.map((it, i) => {
                const pick = menu.pick ?? 0;
                const hi = Math.min(pick, Math.floor((d - menu.at) / 0.18));
                return <div key={i} style={{padding: `${fs * 0.18}px ${fs * 0.4}px`, borderRadius: 10, background: i === hi ? '#eef0f4' : undefined, color: '#2b2b33'}}>{it}</div>;
              })}
            </div>
          ) : null}
        </div>
        <div style={{alignSelf: 'flex-end', width: fs * 1.7, height: fs * 1.7, borderRadius: fs * 0.5, background: accent, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 700, transform: `scale(${1 - 0.18 * Math.sin(Math.min(1, pressed) * Math.PI)})`, boxShadow: pressed ? `0 0 0 ${pressed * 18}px ${accent}33` : undefined}}>↑</div>
      </div>
    </TextLayer>
  );
};

/** small status pill ("Generating…") sliding in, with a spinner or a colored dot */
export const Toast: React.FC<{d: number; text: string; x: number; y: number; size?: number; spinner?: boolean; dot?: string; dark?: boolean; end?: number; from?: 'left' | 'right' | 'top'}> = ({d, text, x, y, size = 40, spinner, dot = '#9ad51c', dark, end, from = 'left'}) => {
  const p = EASE.snap(ip(d, [0, 0.35], [0, 1]));
  const q = end === undefined ? 0 : EASE.snap(ip(d, [end, end + 0.3], [0, 1]));
  const off = (1 - p + q) * 120;
  const tr = from === 'top' ? `translateY(${-off}%)` : `translateX(${(from === 'left' ? -1 : 1) * off}%)`;
  return p > 0 && q < 1 ? (
    <TextLayer>
      <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.4, padding: `${size * 0.35}px ${size * 0.6}px`, borderRadius: 999, background: dark ? 'rgba(20,20,26,.82)' : 'rgba(255,255,255,.95)', color: dark ? 'white' : '#22222a', fontFamily: SANS, fontWeight: 600, fontSize: size, whiteSpace: 'nowrap', boxShadow: '0 12px 34px rgba(0,0,0,.18)', transform: tr, opacity: Math.min(1, p * 2) * (1 - q), filter: `blur(${(1 - p + q) * 8}px)`}}>
        {spinner ? <div style={{width: size * 0.8, height: size * 0.8, borderRadius: '50%', border: `${size * 0.12}px solid ${dot}44`, borderTopColor: dot, transform: `rotate(${d * 540}deg)`}} /> : <div style={{width: size * 0.5, height: size * 0.5, borderRadius: '50%', background: dot}} />}
        {text}
      </div>
    </TextLayer>
  ) : null;
};

/** notification / comment card popping in: initial-letter avatar, name, message, heart */
export const Notice: React.FC<{d: number; name: string; text: string; x: number; y: number; width?: number; color?: string; end?: number}> = ({d, name, text, x, y, width = 640, color = '#f0a050', end}) => {
  const p = sp(d, 12, 200);
  const q = end === undefined ? 0 : ip(d, [end, end + 0.25], [0, 1]);
  const fs = width * 0.05;
  return p > 0 && q < 1 ? (
    <TextLayer>
      <div style={{position: 'absolute', left: x, top: y, width, ...card, borderRadius: 26, padding: fs, display: 'flex', gap: fs * 0.7, fontFamily: SANS, transform: `scale(${p * (1 - q * 0.2)})`, opacity: 1 - q}}>
        <div style={{width: fs * 2.4, height: fs * 2.4, borderRadius: '50%', background: color, color: 'white', fontWeight: 700, fontSize: fs * 1.2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{name.slice(0, 1).toLocaleUpperCase()}</div>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 700, fontSize: fs * 0.85, color: '#22222a'}}>{name}</div>
          <div style={{fontSize: fs, color: '#22222a', lineHeight: 1.3}}>{text}</div>
        </div>
        <div style={{fontSize: fs * 1.1, color: '#c9c9d0'}}>♡</div>
      </div>
    </TextLayer>
  ) : null;
};

/** frosted glass panel floating in the shot (title + animated slider rows), tilted in 3D */
export const Glass: React.FC<{d: number; title: string; rows?: {label: string; value: number}[]; x: number; y: number; width?: number; tilt?: number; dark?: boolean}> = ({d, title, rows = [], x, y, width = 620, tilt = 14, dark = true}) => {
  const p = EASE.out(ip(d, [0, 0.5], [0, 1]));
  const fs = width * 0.055;
  return p > 0 ? (
    <TextLayer>
      <div style={{position: 'absolute', left: x, top: y, width, padding: fs * 1.1, borderRadius: 28, background: dark ? 'rgba(25,28,36,.55)' : 'rgba(255,255,255,.45)', backdropFilter: 'blur(18px)', border: '1.5px solid rgba(255,255,255,.28)', boxShadow: '0 30px 70px rgba(0,0,0,.35)', color: dark ? 'white' : '#1f1f25', fontFamily: SANS, transform: `perspective(1400px) rotateY(${tilt * (2 - p)}deg) translateY(${(1 - p) * 60}px)`, opacity: p, filter: `blur(${(1 - p) * 12}px)`}}>
        <div style={{fontWeight: 700, fontSize: fs * 1.1, marginBottom: fs * 0.8}}>{title}</div>
        {rows.map((r, i) => {
          const v = r.value * EASE.out(ip(d - 0.3 - i * 0.15, [0, 0.8], [0, 1]));
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: fs * 0.6, margin: `${fs * 0.5}px 0`, fontSize: fs * 0.8}}>
              <div style={{width: '30%', opacity: 0.8}}>{r.label}</div>
              <div style={{flex: 1, height: fs * 0.35, borderRadius: 9, background: 'linear-gradient(90deg,#ff5a5a,#ffd34d,#53e08a,#4aa8ff,#b06cff)', position: 'relative'}}>
                <div style={{position: 'absolute', left: `${v * 100}%`, top: '50%', width: fs * 0.8, height: fs * 0.8, borderRadius: '50%', background: 'white', transform: 'translate(-50%,-50%)', boxShadow: '0 2px 8px rgba(0,0,0,.4)'}} />
              </div>
              <div style={{width: fs * 2, textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{Math.round(v * 100)}</div>
            </div>
          );
        })}
      </div>
    </TextLayer>
  ) : null;
};

/** phone frame with any content inside (a video, a still, a scene). Slides up from below. */
export const Phone: React.FC<{d: number; x: number; y: number; width?: number; tilt?: number; children: React.ReactNode}> = ({d, x, y, width = 420, tilt = 0, children}) => {
  const p = sp(d, 15, 140);
  const hh = width * 2.05;
  return p > 0 ? (
    <div style={{position: 'absolute', left: x - width / 2, top: y - hh / 2, width, height: hh, borderRadius: width * 0.13, background: '#0c0c0f', padding: width * 0.03, boxShadow: '0 40px 90px rgba(0,0,0,.45)', transform: `translateY(${(1 - p) * 900}px) rotate(${tilt * p}deg)`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: width * 0.105, overflow: 'hidden', background: '#222'}}>{children}</div>
    </div>
  ) : null;
};

/** ring of cards turning in 3D around a centre (task cards, screenshots, photos) */
export const CardRing: React.FC<{t: number; d: number; items: {text?: string; color: string; src?: string}[]; y?: number; radius?: number; cardW?: number; speed?: number; tilt?: number}> = ({t, d, items, y, radius = 900, cardW = 220, speed = 18, tilt = -12}) => {
  const {w, h} = useSize();
  const p = EASE.out(ip(d, [0, 0.8], [0, 1]));
  return (
    <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: `50% ${(y ?? h / 2) - 200}px`}}>
      <div style={{position: 'absolute', left: w / 2, top: y ?? h / 2, transformStyle: 'preserve-3d', transform: `rotateX(${tilt}deg) rotateY(${t * speed}deg) scale(${0.6 + 0.4 * p})`}}>
        {items.map((it, i) => {
          const a = (i / items.length) * 360;
          return (
            <div key={i} style={{position: 'absolute', left: -cardW / 2, top: -cardW * 0.65, width: cardW, height: cardW * 1.3, borderRadius: cardW * 0.08, background: it.color, transform: `rotateY(${a}deg) translateZ(${radius}px)`, boxShadow: '0 10px 30px rgba(0,0,0,.25)', overflow: 'hidden', fontFamily: SANS, fontWeight: 700, fontSize: cardW * 0.11, color: 'rgba(0,0,0,.72)', padding: cardW * 0.08, boxSizing: 'border-box', opacity: p}}>
              {it.src ? <Img src={staticFile(it.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} /> : it.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Particles: burst (explode from a point), rain (fall and pile up to depth = share of the height), float (drift). shape: dot, pill, star,
 * confetti, heart. Deterministic, so every render is the same.
 */
export const Particles: React.FC<{d: number; kind?: 'burst' | 'rain' | 'float'; n?: number; x?: number; y?: number; colors?: string[]; size?: number; shape?: 'dot' | 'pill' | 'star' | 'confetti' | 'heart'; seed?: number; depth?: number}> = ({d, kind = 'burst', n = 60, x, y, colors = ['#ff5a7a', '#ffd34d', '#4fc4a3', '#6c8cff', '#b06cff', '#ff9f43'], size = 40, shape = 'pill', seed = 1, depth = 0.25}) => {
  const {w, h} = useSize();
  const cx = x ?? w / 2;
  const cy = y ?? h / 2;
  if (d < 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const r1 = rnd(i, seed), r2 = rnd(i, seed + 1), r3 = rnd(i, seed + 2), r4 = rnd(i, seed + 3);
        let px = 0, py = 0, rot = r3 * 360 + d * (r4 - 0.5) * 400, o = 1;
        if (kind === 'burst') {
          const a = r1 * Math.PI * 2;
          const v = (0.4 + r2) * Math.max(w, h) * 0.7;
          const k = EASE.out(Math.min(1, d / 1.2));
          px = cx + Math.cos(a) * v * k;
          py = cy + Math.sin(a) * v * k + d * d * 300;
          o = ip(d, [1.2, 2], [1, 0]);
        } else if (kind === 'rain') {
          const delay = r2 * 1.2;
          const tt = Math.max(0, d - delay);
          px = r1 * w;
          py = Math.min(-size * 2 + tt * tt * 2200, h - size - r3 * Math.max(0, h * depth - size));
          o = d > delay ? 1 : 0;
        } else {
          px = r1 * w + Math.sin(d * (0.5 + r3) + i) * 40;
          py = r2 * h - d * (30 + r3 * 60);
          o = 0.4 + 0.5 * r4;
        }
        const s = size * (0.6 + r4 * 0.8);
        const c = colors[i % colors.length];
        const base: React.CSSProperties = {position: 'absolute', left: px, top: py, transform: `translate(-50%,-50%) rotate(${rot}deg)`, opacity: o};
        if (shape === 'star' || shape === 'heart') return <div key={i} style={{...base, fontSize: s, color: c, lineHeight: 1}}>{shape === 'star' ? '★' : '♥'}</div>;
        const dims = shape === 'pill' ? [s * 1.6, s * 0.8] : shape === 'confetti' ? [s * 0.5, s * 0.9] : [s, s];
        return <div key={i} style={{...base, width: dims[0], height: dims[1], borderRadius: shape === 'confetti' ? 3 : 999, background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,.7), ${c} 45%)`, boxShadow: '0 4px 10px rgba(0,0,0,.18)'}} />;
      })}
    </AbsoluteFill>
  );
};

/** background that flips between colors every `every` seconds (rapid title montage); pattern adds texture */
export const Strobe: React.FC<{t: number; colors?: string[]; every?: number; pattern?: 'none' | 'dots' | 'grid' | 'rays'}> = ({t, colors = ['#b8f03a', '#a3122a', '#7a1bd6', '#0b0b0f', '#2f6df6'], every = 0.23, pattern = 'dots'}) => {
  const i = Math.floor(t / every) % colors.length;
  const c = colors[i];
  const pat = pattern === 'dots' ? 'radial-gradient(rgba(255,255,255,.14) 2px, transparent 2.5px) 0 0/18px 18px' : pattern === 'grid' ? 'linear-gradient(rgba(255,255,255,.1) 2px, transparent 2px) 0 0/60px 60px, linear-gradient(90deg, rgba(255,255,255,.1) 2px, transparent 2px) 0 0/60px 60px' : pattern === 'rays' ? 'repeating-conic-gradient(from 0deg, rgba(255,255,255,.12) 0 8deg, transparent 8deg 16deg)' : 'none';
  return (
    <AbsoluteFill style={{background: c}}>
      <AbsoluteFill style={{background: pat}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,.45) 100%)'}} />
    </AbsoluteFill>
  );
};

/** rotating light rays / glow burst behind a hero title */
export const Rays: React.FC<{t: number; color?: string; x?: number; y?: number; k?: number}> = ({t, color = 'rgba(255,230,140,.55)', x, y, k = 1}) => {
  const {w, h} = useSize();
  return (
    <AbsoluteFill style={{opacity: k}}>
      <div style={{position: 'absolute', left: (x ?? w / 2) - w * 1.5, top: (y ?? h / 2) - w * 1.5, width: w * 3, height: w * 3, background: `repeating-conic-gradient(from ${t * 12}deg, ${color} 0 4deg, transparent 4deg 18deg)`, maskImage: 'radial-gradient(circle, black 0%, transparent 55%)', WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 55%)', filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: (x ?? w / 2) - 300, top: (y ?? h / 2) - 300, width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${color}, transparent 70%)`}} />
    </AbsoluteFill>
  );
};

/** mouse pointer or hand moving along [time, x, y] keys, with a click ripple at each time in clicks */
export const Cursor: React.FC<{t: number; keys: [number, number, number][]; clicks?: number[]; hand?: boolean; size?: number; color?: string}> = ({t, keys, clicks = [], hand, size = 54, color = '#3a5bff'}) => {
  const k = keys;
  let x = k[0][1], y = k[0][2];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const e = EASE.smooth(ip(t, [k[i - 1][0], k[i][0]], [0, 1]));
      x = k[i - 1][1] + (k[i][1] - k[i - 1][1]) * e;
      y = k[i - 1][2] + (k[i][2] - k[i - 1][2]) * e;
      break;
    }
    x = k[i][1];
    y = k[i][2];
  }
  const c = clicks.find((ct) => t >= ct && t < ct + 0.4);
  const press = c === undefined ? 0 : Math.sin(((t - c) / 0.4) * Math.PI);
  return t >= k[0][0] ? (
    <TextLayer>
      {c !== undefined ? <div style={{position: 'absolute', left: x - size, top: y - size, width: size * 2, height: size * 2, borderRadius: '50%', border: `3px solid ${color}`, opacity: 1 - (t - c) / 0.4, transform: `scale(${0.3 + (t - c) * 2.5})`}} /> : null}
      <div style={{position: 'absolute', left: x, top: y, fontSize: size, lineHeight: 1, transform: `scale(${1 - press * 0.15})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.35))'}}>
        {hand ? '👆' : (
          <svg width={size * 0.8} height={size} viewBox="0 0 24 30"><path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 17 L20 17 Z" fill={color} stroke="white" strokeWidth={2} strokeLinejoin="round" /></svg>
        )}
      </div>
    </TextLayer>
  ) : null;
};

/** clean light backdrop with soft color blobs (product / UI ads) */
export const SoftBg: React.FC<{t?: number; base?: string; blobs?: string[]}> = ({t = 0, base = '#f6f5f8', blobs = ['rgba(255,120,160,.35)', 'rgba(255,60,110,.9)', 'rgba(140,170,255,.25)']}) => {
  const {w, h} = useSize();
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -w * 0.15 + Math.sin(t * 0.4) * 30, top: -h * 0.25, width: w * 0.6, height: w * 0.6, borderRadius: '50%', background: `radial-gradient(circle, ${blobs[0]}, transparent 70%)`}} />
      <div style={{position: 'absolute', right: -w * 0.12, bottom: -h * 0.2 + Math.cos(t * 0.5) * 20, width: w * 0.55, height: h * 0.6, borderRadius: '48% 52% 40% 60%', background: blobs[1], transform: `rotate(${-18 + Math.sin(t * 0.3) * 4}deg)`}} />
      <div style={{position: 'absolute', left: w * 0.3, bottom: -h * 0.3, width: w * 0.5, height: w * 0.5, borderRadius: '50%', background: `radial-gradient(circle, ${blobs[2]}, transparent 70%)`}} />
    </AbsoluteFill>
  );
};

/** dark tech backdrop: glowing grid floor and haze */
export const GridBg: React.FC<{t?: number; color?: string; base?: string}> = ({t = 0, color = 'rgba(160,255,60,.35)', base = '#07090a'}) => {
  const {h} = useSize();
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden', perspective: 900}}>
      <div style={{position: 'absolute', left: '-50%', width: '200%', top: h * 0.45, height: h * 1.2, transform: 'rotateX(72deg)', transformOrigin: 'top', backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`, backgroundSize: '90px 90px', backgroundPosition: `0 ${t * 60}px`, maskImage: 'linear-gradient(transparent, black 30%)', WebkitMaskImage: 'linear-gradient(transparent, black 30%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${color.replace(/[\d.]+\)$/, '.18)')}, transparent 60%)`}} />
    </AbsoluteFill>
  );
};

/** simple end card: small centred lines on a plain background */
export const EndCard: React.FC<{d: number; lines: string[]; background?: string; color?: string; size?: number}> = ({d, lines, background = '#f7f6f9', color = '#16161c', size}) => {
  const {w} = useSize();
  const fs = size ?? w * 0.03;
  return (
    <AbsoluteFill style={{background, alignItems: 'center', justifyContent: 'center'}}>
      <TextLayer>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: fs * 0.3}}>
          {lines.map((l, i) => (
            <div key={i} style={{fontFamily: SANS, fontWeight: 700, fontSize: fit(l, w * 0.8, fs, SANS, 700), letterSpacing: '0.04em', color, opacity: ip(d - i * 0.12, [0, 0.4], [0, 1]), filter: `blur(${ip(d - i * 0.12, [0, 0.4], [8, 0])}px)`}}>{l}</div>
          ))}
        </AbsoluteFill>
      </TextLayer>
    </AbsoluteFill>
  );
};

/** editor timeline strip with clips and a moving playhead (for "editing" moments) */
export const Timeline: React.FC<{d: number; clips: {src?: string; color?: string}[]; x?: number; y?: number; width?: number; tag?: string}> = ({d, clips, x, y, width, tag = 'Editing'}) => {
  const {w, h} = useSize();
  const bw = width ?? w * 0.8;
  const ch = bw * 0.09;
  const head = ip(d, [0.3, 2.5], [0, 1]);
  return (
    <TextLayer>
      <div style={{position: 'absolute', left: (x ?? w / 2) - bw / 2, top: (y ?? h / 2) - ch, width: bw, padding: 16, ...card, borderRadius: 20}}>
        <div style={{display: 'flex', gap: 6}}>
          {clips.map((c, i) => {
            const p = sp(d - i * 0.06, 13, 220);
            return <div key={i} style={{flex: 1, height: ch, borderRadius: 8, overflow: 'hidden', background: c.color ?? '#dde', transform: `scaleY(${p})`}}>{c.src ? <Img src={staticFile(c.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : null}</div>;
          })}
        </div>
        <div style={{position: 'absolute', left: 16 + head * (bw - 32), top: 4, bottom: 4, width: 4, background: '#e0613a', borderRadius: 2}}>
          <div style={{position: 'absolute', left: 8, top: -ch * 0.45, padding: '4px 12px', borderRadius: 8, background: '#e0613a', color: 'white', fontFamily: SANS, fontWeight: 600, fontSize: ch * 0.28, whiteSpace: 'nowrap'}}>{tag}</div>
        </div>
      </div>
    </TextLayer>
  );
};

/** placeholder for an icon/logo you draw yourself: a rounded tile with a symbol and a pop */
export const IconPop: React.FC<{d: number; symbol: string; x?: number; y?: number; size?: number; color?: string; bg?: string}> = ({d, symbol, x, y, size = 220, color = '#e8344e', bg = 'white'}) => {
  const {w, h} = useSize();
  const p = sp(d, 9, 160);
  return p > 0 ? (
    <TextLayer>
      <div style={{position: 'absolute', left: (x ?? w / 2) - size / 2, top: (y ?? h / 2) - size / 2, width: size, height: size, borderRadius: size * 0.26, background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontFamily: SANS, fontWeight: 800, transform: `scale(${p}) rotate(${(1 - p) * -40}deg)`, boxShadow: '0 20px 50px rgba(0,0,0,.18)'}}>{symbol}</div>
    </TextLayer>
  ) : null;
};

