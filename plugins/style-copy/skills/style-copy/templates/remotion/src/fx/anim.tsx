// Text animation toolkit. d = seconds since the element started. Works on any canvas size.
import React from 'react';
import {Easing} from 'remotion';
import {COND, EASE, FPS, SANS, TextLayer, fit, ip, rnd, sp, useSize} from './kit';

/**
 * How letters (or words) come in and go out:
 *  type     typewriter, hard letter-by-letter, optional caret     blur    each letter sharpens from a soft blur
 *  rise     letters slide up from behind a line                    pop     letters scale up with overshoot
 *  drop     letters fall in from above and bounce                  flip    letters rotate in on X
 *  scramble random glyphs settle into the word (colors = cycling glyph colors)
 *  stretch  tall blurred letters snap to size                      slide   letters slide in from the right
 *  fade     plain stagger fade                                     wave    rise, then keeps bobbing
 * Exits: the same names, plus backspace (letters removed from the end).
 */
export type Motion = 'type' | 'blur' | 'rise' | 'pop' | 'drop' | 'flip' | 'scramble' | 'stretch' | 'slide' | 'fade' | 'wave';
export type Exit = Motion | 'backspace';

const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVYZƏŞÇĞÖÜ0123456789#$%&@*';
const backOut = Easing.out(Easing.back(2.2));

/** style of one unit at entry progress p (0..1), t = time for looping motions */
const unitStyle = (mode: Motion, p: number, i: number, t: number): React.CSSProperties => {
  const e = EASE.out(p);
  switch (mode) {
    case 'type':
      return {opacity: p > 0 ? 1 : 0};
    case 'blur':
      return {opacity: Math.min(1, p * 1.8), filter: `blur(${(1 - e) * 18}px)`, transform: `scale(${1.35 - 0.35 * e}) translateY(${(1 - e) * -0.15}em)`};
    case 'rise':
      return {transform: `translateY(${(1 - e) * 1.05}em)`, opacity: Math.min(1, p * 3)};
    case 'wave':
      return {transform: `translateY(${(1 - e) * 1.05 + (p >= 1 ? Math.sin(t * 5 + i * 0.6) * 0.06 : 0)}em)`, opacity: Math.min(1, p * 3)};
    case 'pop':
      return {transform: `scale(${p <= 0 ? 0 : backOut(p)})`, opacity: p > 0 ? 1 : 0};
    case 'drop':
      return {transform: `translateY(${p <= 0 ? -1.4 : (1 - backOut(p)) * -1.4}em)`, opacity: p > 0 ? 1 : 0};
    case 'flip':
      return {transform: `perspective(600px) rotateX(${(1 - e) * -95}deg)`, opacity: p > 0.05 ? 1 : 0, transformOrigin: '50% 80%'};
    case 'stretch':
      return {transform: `scaleY(${1 + (1 - e) * 1.6}) translateY(${(1 - e) * 0.4}em)`, filter: `blur(${(1 - e) * 12}px)`, opacity: Math.min(1, p * 2)};
    case 'slide':
      return {transform: `translateX(${(1 - e) * 0.8}em)`, opacity: e, filter: `blur(${(1 - e) * 6}px)`};
    case 'fade':
      return {opacity: e};
    case 'scramble':
      return {opacity: p > 0 ? 1 : 0};
  }
};

export type AnimProps = {
  d: number;
  text: string;
  mode?: Motion;
  /** animate per letter (default) or per word */
  by?: 'letter' | 'word';
  /** seconds between units, and length of each unit's animation */
  stagger?: number;
  dur?: number;
  /** exit: starts `end` seconds after d = 0 */
  end?: number;
  exit?: Exit;
  /** position: x, y = anchor point (default: centred horizontally); align picks the anchor */
  x?: number;
  y?: number;
  align?: 'left' | 'center' | 'right';
  /** size in px, shrunk to fit width */
  size?: number;
  width?: number;
  font?: string;
  weight?: number;
  color?: string;
  /** text-shadow, gradient fill, letter spacing, rotation etc. */
  style?: React.CSSProperties;
  caret?: boolean;
  /** colors cycled while scrambling (colorful logo builds) */
  colors?: string[];
  /** gradient fill for the letters, e.g. 'linear-gradient(180deg,#fff,#bbb)' (a fill on style does not work) */
  fill?: string;
};

/** Animated line of text. The workhorse: use it for most captions, titles and big words. */
export const AnimText: React.FC<AnimProps> = (p) => (
  <TextLayer>
    <AnimLine {...p} />
  </TextLayer>
);

/** the same without TextLayer, for use inside cards, boxes and UI that are already wrapped */
export const AnimLine: React.FC<AnimProps> = ({d, text, mode = 'blur', by = 'letter', stagger, dur, end, exit, x, y = 0, align = 'center', size = 140, width, font = COND, weight = 700, color = 'white', style, caret, colors, fill}) => {
  const {w} = useSize();
  const units = by === 'word' ? text.split(/(\s+)/) : Array.from(text);
  const st = stagger ?? (by === 'word' ? 0.09 : mode === 'type' ? 0.045 : 0.035);
  const du = dur ?? (mode === 'type' ? 0.001 : mode === 'pop' || mode === 'drop' ? 0.32 : 0.26);
  const t = d;
  const fs = fit(text, width ?? w * 0.92, size, font, weight);
  const n = units.length;
  const left = x === undefined ? 0 : align === 'center' ? x - w : align === 'right' ? x - 2 * w : x;
  const boxW = x === undefined ? w : 2 * w;
  if (d < 0) return null;
  const f = Math.round(d * FPS);
  let lastShown = -1;
  const spans = units.map((u, i) => {
    const pin = ip(d - i * st, [0, du], [0, 1]);
    let style1 = unitStyle(mode, pin, i, t);
    let content = u;
    if (mode === 'scramble' && pin > 0 && d - i * st < 0.32 && u.trim()) {
      content = Array.from(u).map((c, j) => GLYPHS[Math.floor(rnd(f + j, i) * GLYPHS.length)]).join('');
      if (colors) style1 = {...style1, color: colors[(f + i) % colors.length]};
    }
    if (end !== undefined && exit) {
      const order = exit === 'backspace' ? n - 1 - i : i;
      const q = ip(d - end - order * (exit === 'backspace' ? 0.03 : st * 0.6), [0, exit === 'backspace' ? 0.001 : du], [0, 1]);
      if (q > 0) {
        if (exit === 'backspace' || exit === 'type') style1 = {...style1, opacity: 0};
        else {
          const o = unitStyle(exit as Motion, 1 - q, i, t);
          style1 = {...style1, ...o, opacity: Math.min(Number(style1.opacity ?? 1), Number(o.opacity ?? 1 - q))};
        }
      }
    }
    if (Number(style1.opacity ?? 1) > 0) lastShown = i;
    const paint: React.CSSProperties = fill ? {background: fill, WebkitBackgroundClip: 'text', color: 'transparent', padding: '0.28em 0 0.12em', margin: '-0.28em 0 -0.12em'} : {};
    return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', ...paint, ...style1}}>{content}</span>;
  });
  const blink = caret && Math.floor(d * 2.2) % 2 === 0;
  return (
    <div style={{position: 'absolute', left, top: y, width: boxW, textAlign: x === undefined ? 'center' : align, fontFamily: font, fontWeight: weight, fontSize: fs, lineHeight: 1.2, color, whiteSpace: 'nowrap', ...style}}>
      {spans}
      {caret ? <span style={{display: 'inline-block', width: '0.06em', height: '0.95em', marginLeft: '0.04em', verticalAlign: '-0.1em', background: 'currentColor', opacity: blink && lastShown < n ? 1 : 0}} /> : null}
    </div>
  );
};

/**
 * Words stacking: each new line appears on top and pushes the older ones down, which shrink, blur and
 * fade (the "Nə ... çəkirsən" look). lines = [[start, text], ...]
 */
export const WordStack: React.FC<{d: number; lines: [number, string][]; y: number; size?: number; gap?: number; mode?: Motion; color?: string; font?: string; style?: React.CSSProperties}> = ({d, lines, y, size = 190, gap = 1.05, mode = 'blur', color = 'white', font = COND, style}) => (
  <TextLayer>
    {lines.map(([at, text], i) => {
      const newer = lines.filter(([b], j) => j > i && d >= b).length;
      const push = lines.slice(i + 1).reduce((acc, [b]) => acc + EASE.snap(ip(d - b, [0, 0.25], [0, 1])), 0);
      const k = Math.min(push, 2);
      if (d < at || newer > 2) return null;
      return (
        <div key={i} style={{position: 'absolute', left: 0, top: 0, width: '100%', transform: `translateY(${push * size * gap * 0.75}px) scale(${1 - k * 0.22})`, transformOrigin: `50% ${y}px`, filter: `blur(${k * 7}px)`, opacity: 1 - k * 0.45}}>
          <AnimLine d={d - at} text={text} y={y} size={size} mode={mode} color={color} font={font} style={style} />
        </div>
      );
    })}
  </TextLayer>
);

/**
 * Status lines replacing each other in one place ("Analyzing...", "Rendering..."), each fading in with a
 * stagger and blurring out. hi = a word to color with accent. glow and bar for the neon look with a
 * progress underline.
 */
export const CycleText: React.FC<{d: number; items: {at: number; text: string; hi?: string}[]; y?: number; size?: number; color?: string; accent?: string; font?: string; weight?: number; glow?: boolean; bar?: boolean}> = ({d, items, y, size = 56, color = '#2b2b33', accent = '#e0613a', font = SANS, weight = 500, glow, bar}) => {
  const {h} = useSize();
  const yy = y ?? h / 2 - size * 0.6;
  return (
    <TextLayer>
      {items.map((it, i) => {
        const nextAt = items[i + 1]?.at ?? 1e9;
        if (d < it.at || d > nextAt + 0.3) return null;
        const k = ip(d, [nextAt - 0.05, nextAt + 0.25], [0, 1]);
        const words = it.text.split(' ');
        const len = (items[i + 1]?.at ?? it.at + 2) - it.at;
        return (
          <div key={i} style={{position: 'absolute', top: yy, width: '100%', textAlign: 'center', filter: `blur(${k * 12}px)`, opacity: 1 - k}}>
            <div style={{display: 'inline-block', position: 'relative', fontFamily: font, fontWeight: weight, fontSize: size, color, whiteSpace: 'nowrap', textShadow: glow ? `0 0 18px ${color}, 0 0 50px ${color}88` : undefined}}>
              {words.map((wd, j) => {
                const p = ip(d - it.at - j * 0.06, [0, 0.35], [0, 1]);
                const isHi = it.hi && wd.includes(it.hi);
                return <span key={j} style={{display: 'inline-block', whiteSpace: 'pre', opacity: p, filter: `blur(${(1 - p) * 8}px)`, color: isHi ? accent : undefined}}>{wd + (j < words.length - 1 ? ' ' : '')}</span>;
              })}
              {bar ? <div style={{position: 'absolute', left: 0, bottom: -size * 0.32, height: Math.max(3, size * 0.08), borderRadius: 4, width: `${ip(d - it.at, [0.1, len], [0, 100])}%`, background: color, boxShadow: glow ? `0 0 14px ${color}` : undefined}} /> : null}
            </div>
          </div>
        );
      })}
    </TextLayer>
  );
};

/** words popping in as colored tilted tiles one after another, straightening at settle (seconds) */
export const WordTiles: React.FC<{d: number; words: string[]; x?: number; y?: number; size?: number; colors?: string[]; textColor?: string[]; stagger?: number; settle?: number; font?: string}> = ({d, words, x, y, size = 110, colors = ['#9b7bea', '#4fc4a3', '#f2c14e', '#ffffff', '#ef6f6c'], textColor = ['white', 'white', '#2b2b33', '#16161c', 'white'], stagger = 0.22, settle, font = SANS}) => {
  const {w, h} = useSize();
  const s = settle === undefined ? 0 : EASE.smooth(ip(d - settle, [0, 0.4], [0, 1]));
  return (
    <TextLayer>
      <div style={{position: 'absolute', left: x === undefined ? 0 : x, top: y ?? h / 2 - size, width: x === undefined ? w : undefined, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: size * 0.12, maxWidth: x === undefined ? w : w - x}}>
        {words.map((wd, i) => {
          const p = sp(d - i * stagger, 11, 190);
          const r = (rnd(i, 4) - 0.5) * 16 * (1 - s);
          const dy = (rnd(i, 5) - 0.5) * size * 0.5 * (1 - s);
          return p > 0 ? (
            <span key={i} style={{display: 'inline-block', padding: `${size * 0.04}px ${size * 0.18}px`, borderRadius: size * 0.12, background: colors[i % colors.length], color: textColor[i % textColor.length], fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1.15, transform: `translateY(${dy}px) rotate(${r}deg) scale(${p})`, boxShadow: '0 10px 28px rgba(0,0,0,.25)', whiteSpace: 'nowrap'}}>{wd}</span>
          ) : null;
        })}
      </div>
    </TextLayer>
  );
};

/** two-tone stacked label ("Auto-Tracked / Task Completion"): two pills sliding in one after the other */
export const PillPair: React.FC<{d: number; top: string; bottom: string; x: number; y: number; size?: number; topBg?: string; bottomBg?: string; topColor?: string; bottomColor?: string; align?: 'left' | 'right'; end?: number}> = ({d, top, bottom, x, y, size = 64, topBg = '#f7cf6b', bottomBg = 'white', topColor = '#2b2b33', bottomColor = '#2b2b33', align = 'right', end}) => {
  const pill = (txt: string, bg: string, c: string, delay: number, dy: number) => {
    const p = EASE.snap(ip(d - delay, [0, 0.35], [0, 1]));
    const q = end === undefined ? 0 : EASE.snap(ip(d - end - delay * 0.5, [0, 0.3], [0, 1]));
    return (
      <div style={{position: 'absolute', top: y + dy, [align]: x, padding: `${size * 0.06}px ${size * 0.3}px`, borderRadius: size * 0.18, background: bg, color: c, fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.2, whiteSpace: 'nowrap', transform: `translateX(${(align === 'right' ? 1 : -1) * ((1 - p) + q) * 140}%)`, filter: `blur(${(1 - p + q) * 10}px)`, opacity: Math.min(p * 2, 1 - q), boxShadow: '0 8px 20px rgba(0,0,0,.18)'}}>{txt}</div>
    );
  };
  return (
    <TextLayer>
      {pill(top, topBg, topColor, 0, 0)}
      {pill(bottom, bottomBg, bottomColor, 0.12, size * 1.28)}
    </TextLayer>
  );
};

/** title inside an editor-style selection box that draws itself, text scrambles in, corner handles pop */
export const BoxTitle: React.FC<{d: number; text: string; y?: number; size?: number; color?: string; line?: string; small?: string; font?: string}> = ({d, text, y, size = 220, color = 'white', line = 'rgba(255,255,255,.9)', small, font = SANS}) => {
  const {w, h} = useSize();
  const fs = fit(text, w * 0.8, size, font, 800);
  const bw = Math.min(w * 0.9, fs * text.length * 0.62 + fs * 0.6);
  const bh = fs * 1.25;
  const top = y ?? h / 2 - bh / 2;
  const draw = EASE.snap(ip(d, [0, 0.45], [0, 1]));
  const per = 2 * (bw + bh);
  return (
    <TextLayer>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={(w - bw) / 2} y={top} width={bw} height={bh} fill="none" stroke={line} strokeWidth={4} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} />
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => {
          const p = sp(d - 0.4 - i * 0.04, 12, 220);
          return <rect key={i} x={(w - bw) / 2 + a * bw - 9 * p} y={top + b * bh - 9 * p} width={18 * p} height={18 * p} fill="white" stroke={line} />;
        })}
      </svg>
      {small ? <AnimLine d={d - 0.25} text={small} y={top - fs * 0.42} size={fs * 0.2} mode="fade" font={font} weight={600} color={color} /> : null}
      <AnimLine d={d - 0.2} text={text} y={top + bh / 2 - fs * 0.62} size={fs} mode="scramble" stagger={0.05} font={font} weight={800} color={color} />
    </TextLayer>
  );
};

/** highlighter stroke sweeping behind a word (put it before the text) */
export const Marker: React.FC<{d: number; x: number; y: number; w: number; h: number; color?: string; r?: number}> = ({d, x, y, w, h, color = 'rgba(255,220,0,.85)', r = -1.5}) => (
  <TextLayer>
    <div style={{position: 'absolute', left: x, top: y, width: w * EASE.snap(ip(d, [0, 0.35], [0, 1])), height: h, background: color, borderRadius: h * 0.2, transform: `rotate(${r}deg)`, transformOrigin: 'left center'}} />
  </TextLayer>
);

/** a line drawing itself along an SVG path (doodles round the head, arrows, underlines) */
export const DrawPath: React.FC<{d: number; path: string; dur?: number; color?: string; width?: number; glow?: boolean; end?: number}> = ({d, path, dur = 0.5, color = '#ff3b3b', width = 6, glow = true, end}) => {
  const {w, h} = useSize();
  const k = EASE.smooth(ip(d, [0, dur], [0, 1]));
  const gone = end === undefined ? 0 : ip(d, [end, end + 0.25], [0, 1]);
  return k > 0 ? (
    <TextLayer>
      <svg width={w} height={h} style={{position: 'absolute', filter: glow ? `drop-shadow(0 0 8px ${color})` : undefined, opacity: 1 - gone}}>
        <path d={path} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      </svg>
    </TextLayer>
  ) : null;
};

/** number counting up to `to` (prefix/suffix e.g. "$", "%") */
export const Counter: React.FC<{d: number; to: number; from?: number; dur?: number; y: number; size?: number; prefix?: string; suffix?: string; color?: string; font?: string; decimals?: number}> = ({d, to, from = 0, dur = 1.1, y, size = 260, prefix = '', suffix = '', color = 'white', font = COND, decimals = 0}) => {
  if (d < 0) return null;
  const v = from + (to - from) * EASE.out(ip(d, [0, dur], [0, 1]));
  return (
    <TextLayer>
      <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 700, fontSize: size, color, fontVariantNumeric: 'tabular-nums', transform: `scale(${0.8 + 0.2 * sp(d)})`}}>{prefix}{v.toFixed(decimals)}{suffix}</div>
    </TextLayer>
  );
};
