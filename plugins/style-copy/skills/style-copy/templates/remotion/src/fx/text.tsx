// Animated type. d = seconds since the element started.
import React from 'react';
import {COND, H, SANS, SCRIPT, TextLayer, W, fit, into, ip, out, sp} from './kit';

export const GOLD = 'linear-gradient(160deg,#ffe488 0%,#f3b21c 45%,#ffd34d 70%,#d89308 100%)';
/** gradient-filled text; the padding keeps the dot of İ from being clipped */
const Fill: React.FC<{fill: string; children: React.ReactNode}> = ({fill, children}) => (
  <span style={{background: fill, WebkitBackgroundClip: 'text', color: 'transparent', display: 'inline-block', padding: '0.28em 0.04em 0.12em', margin: '-0.28em 0 -0.12em'}}>{children}</span>
);

/** giant word, normally passed to <Layered behind={...}>. select adds an editor selection box. */
export const HeroWord: React.FC<{d: number; text: string; y?: number; max?: number; fill?: string; select?: boolean}> = ({d, text, y = 250, max = 450, fill = GOLD, select}) => {
  const p = sp(d, 14, 120);
  const size = fit(text, 1030, max);
  const k = ip(d, [0.4, 0.75], [0, 1], out);
  const w = 760 + 290 * k;
  const h = (size * 1.25) * (0.8 + 0.25 * k);
  return (
    <TextLayer>
      <div style={{position: 'absolute', top: y, width: W, textAlign: 'center', fontFamily: COND, fontWeight: 700, fontSize: size, lineHeight: 1.2, whiteSpace: 'nowrap', transform: `translate(${(1 - p) * -330}px, ${(1 - p) * 120}px) scale(${0.12 + 0.88 * p}) rotate(${(1 - p) * -14}deg)`, opacity: p > 0.02 ? 1 : 0, filter: 'drop-shadow(0 14px 18px rgba(60,30,0,.55))'}}>
        <Fill fill={fill}>{text}</Fill>
      </div>
      {select && d > 0.4 ? (
        <div style={{position: 'absolute', left: 540 - w / 2, top: y + size * 0.62 - h / 2, width: w, height: h, border: '3px solid rgba(255,255,255,.95)'}}>
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => <div key={`${a}${b}`} style={{position: 'absolute', left: a * (w - 3) - 9, top: b * (h - 3) - 9, width: 18, height: 18, background: '#ffd633', border: '2px solid white'}} />)}
        </div>
      ) : null}
    </TextLayer>
  );
};

/** giant letters that drop in one by one */
export const DropWord: React.FC<{d: number; text: string; y?: number; max?: number; color?: string; shade?: string}> = ({d, text, y = 140, max = 420, color = '#ffd90f', shade = '#b98a00'}) => (
  <TextLayer>
    <div style={{position: 'absolute', top: y, width: W, display: 'flex', justifyContent: 'center', whiteSpace: 'pre', fontFamily: COND, fontWeight: 700, fontSize: fit(text, 1020, max), lineHeight: 1.2}}>
      {Array.from(text).map((c, i) => {
        const p = sp(d - i * 0.04, 12, 210);
        return <span key={i} style={{display: 'inline-block', color, textShadow: `0 0 30px ${color}99, 6px 8px 0 ${shade}`, transform: `translateY(${(1 - p) * -180}px) scale(${p})`}}>{c}</span>;
      })}
    </div>
  </TextLayer>
);

/** thick extruded 3D-looking word */
export const DeepWord: React.FC<{d: number; text: string; y: number; max?: number; color?: string; side?: string}> = ({d, text, y, max = 320, color = '#8f141a', side = '#420809'}) => {
  const p = sp(d, 15, 170);
  const extrude = Array.from({length: 12}, (_, i) => `${i + 1}px ${i + 1}px 0 ${side}`).join(',');
  return p > 0 ? (
    <TextLayer>
      <div style={{position: 'absolute', top: y, width: W, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: COND, fontWeight: 700, fontSize: fit(text, 1010, max), lineHeight: 1.2, color, textShadow: `${extrude}, 18px 24px 26px rgba(0,0,0,.5)`, transform: `scale(${1.5 - 0.5 * p})`, opacity: Math.min(1, p * 1.5)}}>{text}</div>
    </TextLayer>
  ) : null;
};

/** word on a curve, letters appearing in order. Keep y below the chin. */
export const CurvedWord: React.FC<{d: number; text: string; y?: number; size?: number; bend?: number; color?: string; weight?: number; glow?: string}> = ({d, text, y = 1470, size = 150, bend = 105, color = 'white', weight = 700, glow = 'rgba(0,0,0,.65)'}) => {
  const id = `curve-${y}-${text.length}`;
  const s = fit(text, 820, size, SANS, weight);
  return (
    <TextLayer>
      <svg width={W} height={H} style={{position: 'absolute', filter: `drop-shadow(0 4px 12px ${glow}) drop-shadow(0 0 5px rgba(0,0,0,.5))`}}>
        <path id={id} d={`M 100 ${y} Q 540 ${y + bend} 980 ${y}`} fill="none" />
        <text fontFamily={SANS} fontWeight={weight} fontSize={s} fill={color} textAnchor="middle">
          <textPath href={`#${id}`} startOffset="50%">
            {Array.from(text).map((c, i) => <tspan key={i} opacity={ip(d - i * 0.033, [0, 0.13], [0, 1])}>{c}</tspan>)}
          </textPath>
        </text>
      </svg>
    </TextLayer>
  );
};

/** thin glowing word arced along any SVG path, for example around the head */
export const ArcText: React.FC<{d: number; text: string; path: string; size?: number; color?: string; glow?: string}> = ({d, text, path, size = 110, color = 'white', glow = 'rgba(255,255,255,.85)'}) => {
  const id = `arc-${path.replace(/[^0-9]/g, '').slice(0, 12)}-${text.length}`;
  return (
    <TextLayer>
      <svg width={W} height={H} style={{position: 'absolute', filter: `drop-shadow(0 0 12px ${glow}) drop-shadow(0 0 4px rgba(0,0,0,.6))`}}>
        <path id={id} d={path} fill="none" />
        <text fontFamily={SANS} fontWeight={300} fontSize={size} fill={color} textAnchor="middle">
          <textPath href={`#${id}`} startOffset="50%">
            {Array.from(text).map((c, i) => <tspan key={i} opacity={ip(d - i * 0.03, [0, 0.14], [0, 1])}>{c}</tspan>)}
          </textPath>
        </text>
      </svg>
    </TextLayer>
  );
};

/** big condensed striped word that rises into place (lower third) */
export const StripeWord: React.FC<{d: number; text: string; y: number; max?: number; fade?: number}> = ({d, text, y, max = 230, fade = 1}) => {
  const p = ip(d, [0, 0.22], [0, 1], out);
  return (
    <TextLayer>
      <div style={{position: 'absolute', top: y, width: W, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: COND, fontWeight: 700, fontSize: fit(text, 1000, max), lineHeight: 1.2, opacity: p * fade, transform: `translateY(${(1 - p) * 110}px) scaleY(${1 + (1 - p) * 0.5})`, filter: `blur(${(1 - p) * 14}px) drop-shadow(0 8px 10px rgba(0,0,0,.7)) drop-shadow(0 0 3px rgba(0,0,0,.6))`}}>
        <Fill fill="repeating-linear-gradient(180deg,#ffffff 0 7px,#d4d4d4 7px 9px)">{text}</Fill>
      </div>
    </TextLayer>
  );
};

/** tilted tape or label that pops in; centred on x, y. fly = seconds after which it flies off sideways. */
export const Label: React.FC<{d: number; text: string; x: number; y: number; r?: number; size?: number; background?: string; color?: string; glow?: string; fly?: number; dir?: 1 | -1; width?: number}> = ({width = 900, d, text, x, y, r = -6, size = 108, background = 'linear-gradient(180deg,#fff2a6,#ffd94a)', color = '#9b1d14', glow = 'rgba(0,0,0,.4)', fly, dir = 1}) => {
  const p = sp(d, 12, 200);
  const away = fly === undefined ? 0 : ip(d, [fly, fly + 0.25], [0, 1], into);
  return p > 0 ? (
    <TextLayer>
      <div style={{position: 'absolute', left: x + dir * away * 700, top: y - away * 130, transform: `translate(-50%,-50%) scale(${p}) rotate(${r + (1 - p) * 30 + dir * away * 40}deg)`, background, color, borderRadius: 12, padding: '6px 28px', fontFamily: COND, fontWeight: 700, fontSize: fit(text, width, size), lineHeight: 1.3, whiteSpace: 'nowrap', boxShadow: `0 14px 30px ${glow}`}}>{text}</div>
    </TextLayer>
  ) : null;
};

/** glowing headline; reveal types it letter by letter over that many seconds */
export const GlowTitle: React.FC<{d: number; text: string; y: number; max?: number; color?: string; shade?: string; reveal?: number; width?: number}> = ({width = 980, d, text, y, max = 170, color = '#ee2528', shade = '#4d0204', reveal}) => {
  const n = reveal ? Math.ceil(ip(d, [0, reveal], [0, text.length])) : text.length;
  return (
    <TextLayer>
      <div style={{position: 'absolute', top: y, width: W, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: COND, fontWeight: 700, fontSize: fit(text, width, max), lineHeight: 1.2, color, textShadow: `0 5px 0 ${shade}, 0 0 34px ${color}aa`, opacity: ip(d, [0, 0.15], [0, 1])}}>{text.slice(0, n)}</div>
    </TextLayer>
  );
};

/** glowing handwritten line, wiped on from the left */
export const ScriptLine: React.FC<{d: number; text: string; y?: number; max?: number; dur?: number}> = ({d, text, y = 1430, max = 160, dur = 0.55}) => {
  const k = ip(d, [0, dur], [0, 1]);
  return k > 0 ? (
    <TextLayer>
      <div style={{position: 'absolute', top: y, width: W, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: SCRIPT, fontSize: fit(text, 940, max, SCRIPT, 400), lineHeight: 1.4, color: 'white', textShadow: '0 0 18px white, 0 0 55px rgba(255,255,255,.75)', clipPath: `inset(-80px ${(1 - k) * 100}% -80px 0)`}}>{text}</div>
    </TextLayer>
  ) : null;
};
