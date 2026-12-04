import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import type {Timeline} from './types';

const FONT = 'Inter, -apple-system, "Segoe UI", sans-serif';
const BLUE = '#a9c2ee';
const ORANGE = '#ff9b3d';
const EMOJI = '"Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji"';

const useT = () => {
  const {fps} = useVideoConfig();
  return useCurrentFrame() / fps;
};
const useSpring = (at: number, damping = 14, stiffness = 170) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - Math.round(at * fps), fps, config: {damping, stiffness, mass: 0.7}});
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const fade = (t: number, a: number, b: number, inD = 0.2, outD = 0.25) =>
  interpolate(t, [a, a + inD, b - outD, b], [0, 1, 1, 0], clamp);

/* ---------- footage with section punch-ins ---------- */
const Footage: React.FC<{src: string; zooms: [number, number, number][]; transparent?: boolean}> = ({src, zooms, transparent}) => {
  const t = useT();
  const {durationInFrames, fps} = useVideoConfig();
  const list = zooms.length ? zooms : [[0, 1, 1] as [number, number, number]];
  let i = 0;
  list.forEach((z, k) => t >= z[0] && (i = k));
  const [start, from, to] = list[i];
  const end = list[i + 1]?.[0] ?? durationInFrames / fps;
  const drift = interpolate(t, [start, Math.max(end, start + 0.1)], [from, to], clamp);
  const prev = i ? list[i - 1][2] : from;
  const k = interpolate(t, [start, start + 0.27], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{transform: `scale(${prev + (drift - prev) * k})`, transformOrigin: '50% 33%'}}>
      <OffthreadVideo src={staticFile(src)} muted transparent={transparent} />
    </AbsoluteFill>
  );
};

const Shade: React.FC = () => (
  <>
    <AbsoluteFill
      style={{background: 'linear-gradient(180deg, rgba(22,28,34,.78) 0%, rgba(22,28,34,.62) 24%, rgba(22,28,34,.20) 40%, rgba(22,28,34,0) 50%, rgba(22,28,34,0) 72%, rgba(22,28,34,.35) 100%)'}}
    />
    <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(10,14,20,.45)'}} />
  </>
);

/* ---------- persistent series label ---------- */
const Series: React.FC<{series: NonNullable<Timeline['series']>}> = ({series}) => {
  const t = useT();
  const pill = useSpring(series.pillAt ?? 0.3);
  return (
    <div style={{position: 'absolute', left: 80, top: 196, color: 'white', textShadow: '0 2px 8px rgba(0,0,0,.35)', opacity: fade(t, 0.15, 99999)}}>
      <div style={{fontSize: 31, fontWeight: 700, letterSpacing: 0.2}}>{series.title}</div>
      <div style={{fontSize: 26, opacity: 0.85, marginTop: 2}}>{series.subtitle}</div>
      {series.pill ? (
        <div style={{display: 'inline-block', marginTop: 14, padding: '9px 20px', borderRadius: 40, background: 'rgba(255,255,255,.2)', border: '1px solid rgba(255,255,255,.25)', fontSize: 23, opacity: pill, transform: `translateX(${(1 - pill) * -40}px)`}}>{series.pill}</div>
      ) : null}
    </div>
  );
};

/* ---------- headline block ---------- */
const Line: React.FC<{at: number; children: React.ReactNode; style: React.CSSProperties}> = ({at, children, style}) => {
  const p = useSpring(at, 18, 190);
  return (
    <div style={{...style, opacity: Math.min(1, p * 1.2), transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${Math.max(0, 1 - p) * 8}px)`, whiteSpace: 'nowrap'}}>
      {children}
    </div>
  );
};
const Headline: React.FC<{heads: Timeline['heads']; accent: Record<string, string>}> = ({heads, accent}) => {
  const t = useT();
  return (
    <>
      {heads.filter((h) => t >= h.a && t < h.b).map((h) => (
        <div key={h.a} style={{position: 'absolute', left: 80, top: 350, color: 'white', opacity: interpolate(t, [h.b - 0.22, h.b], [1, 0], clamp), textShadow: '0 3px 16px rgba(0,0,0,.4)'}}>
          <Line at={h.lead[0]} style={{fontSize: 41, fontWeight: 400, letterSpacing: -0.4}}>{h.lead[1]}</Line>
          <Line at={h.l1[0]} style={{fontSize: 78, fontWeight: 800, letterSpacing: -2.2, lineHeight: 1.04}}>{h.l1[1]}</Line>
          <Line at={h.l2?.[0] ?? h.b} style={{fontSize: 78, fontWeight: 800, letterSpacing: -2.2, lineHeight: 1.04, color: accent[h.color] ?? h.color}}>{h.l2?.[1]}</Line>
          {h.sub ? <Line at={h.sub[0]} style={{fontSize: 38, marginTop: 4}}>{h.sub[1]}</Line> : null}
        </div>
      ))}
    </>
  );
};

/* ---------- emoji hanging on a string ---------- */
const Hang: React.FC<{a: number; b: number; x: number; len: number; emoji: string; size?: number}> = ({a, b, x, len, emoji, size = 104}) => {
  const t = useT();
  const drop = useSpring(a, 11, 90);
  if (t < a || t > b) return null;
  const up = interpolate(t, [b - 0.3, b], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const swing = 7 * Math.exp(-(t - a) * 0.8) * Math.sin((t - a) * 6) + 1.6 * Math.sin((t - a) * 2.3);
  const L = len * drop * (1 - up) - up * 200;
  return (
    <div style={{position: 'absolute', left: x, top: -10, transformOrigin: '0 0', transform: `rotate(${swing}deg)`}}>
      <div style={{position: 'absolute', left: -1, top: 0, width: 2.5, height: Math.max(0, L), background: 'rgba(255,255,255,.8)'}} />
      <div style={{position: 'absolute', left: -size / 2, top: L - 12, width: size, textAlign: 'center', fontSize: size * 0.9, fontFamily: EMOJI, lineHeight: 1, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,.35))'}}>{emoji}</div>
    </div>
  );
};

/* ---------- thumbnail stack ---------- */
const Thumbs: React.FC<{a: number; b: number; images: string[]}> = ({a, b, images}) => {
  const t = useT();
  if (t < a || t > b) return null;
  const step = Math.floor((t - a) / 0.6);
  return (
    <>
      {[0, 1, 2].map((i) => <Thumb key={i} i={i} at={a + i * 0.18} src={images[(step * 2 + i) % images.length]} o={fade(t, a, b)} />)}
    </>
  );
};
const Thumb: React.FC<{i: number; at: number; src: string; o: number}> = ({i, at, src, o}) => {
  const p = useSpring(at);
  return (
    <div style={{position: 'absolute', right: 52, top: 690 + i * 176, width: 156, height: 160, borderRadius: 24, overflow: 'hidden', border: '4px solid rgba(255,255,255,.95)', boxShadow: '0 14px 30px rgba(0,0,0,.35)', opacity: o * p, transform: `translateX(${(1 - p) * 220}px) rotate(${i % 2 ? 2 : -2}deg)`}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  );
};

/* ---------- pills & bubbles ---------- */
const Pill: React.FC<{a: number; b: number; y: number; children: React.ReactNode; solid?: boolean; blue?: boolean; x?: number; right?: number}> = ({a, b, y, children, solid, blue, x, right}) => {
  const t = useT();
  const p = useSpring(a, 12, 200);
  if (t < a || t > b) return null;
  const centered = x === undefined && right === undefined;
  return (
    <div style={{position: 'absolute', top: y, left: centered ? 0 : x, right: centered ? 0 : right, display: 'flex', justifyContent: 'center', opacity: fade(t, a, b, 0.12)}}>
      <div style={{padding: '18px 34px', borderRadius: 50, fontSize: 38, fontWeight: 500, whiteSpace: 'nowrap', color: solid ? '#15181d' : 'white', background: blue ? '#0a84ff' : solid ? 'rgba(255,255,255,.96)' : 'rgba(40,44,52,.5)', border: solid || blue ? 'none' : '1.5px solid rgba(255,255,255,.3)', backdropFilter: 'blur(14px)', boxShadow: '0 12px 28px rgba(0,0,0,.25)', transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 30}px)`}}>
        {children}
      </div>
    </div>
  );
};

/* ---------- terminal window ---------- */
const Terminal: React.FC<{a: number; b: number; command: string; file?: string; title?: string}> = ({a, b, command: CMD, file, title = 'Claude Code'}) => {
  const t = useT();
  const p = useSpring(a, 15, 160);
  if (t < a || t > b) return null;
  const n = Math.floor(interpolate(t, [a + 0.5, a + 2.7], [0, CMD.length], clamp));
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 1505, borderRadius: 28, background: 'rgba(24,26,31,.96)', color: '#eef0f4', boxShadow: '0 30px 60px rgba(0,0,0,.45)', overflow: 'hidden', opacity: fade(t, a, b), transform: `translateY(${(1 - p) * 120}px) scale(${0.9 + 0.1 * p})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 11, padding: '18px 26px', background: 'rgba(255,255,255,.05)', fontSize: 27}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 17, height: 17, borderRadius: 9, background: c}} />)}
        <span style={{marginLeft: 14, color: '#e08a65'}}>✳</span><span>{title}</span>
      </div>
      <div style={{padding: '22px 28px 28px'}}>
        {file ? <div style={{display: 'inline-block', padding: '8px 18px', borderRadius: 10, background: 'rgba(255,255,255,.09)', fontSize: 25, marginBottom: 18}}>🎞️ {file}</div> : null}
        <div style={{display: 'flex', gap: 16, fontSize: 34, minHeight: 88, lineHeight: 1.3}}>
          <span style={{color: '#ef6b6b'}}>&gt;</span>
          <span style={{wordBreak: 'break-word'}}>{CMD.slice(0, n)}<span style={{display: 'inline-block', width: 15, height: 36, marginLeft: 3, verticalAlign: 'middle', background: 'white', opacity: n < CMD.length || Math.floor(t * 2) % 2 ? 1 : 0}} /></span>
        </div>
      </div>
    </div>
  );
};

/* ---------- checklist card ---------- */
const Check: React.FC<{at: number; label: string}> = ({at, label}) => {
  const p = useSpring(at, 11, 200);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, height: 49, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * -30}px)`}}>
      <div style={{width: 36, height: 36, borderRadius: 18, background: '#27c24c', color: 'white', fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`}}>✓</div>
      <span style={{fontSize: 34}}>{label}</span>
    </div>
  );
};
const Card: React.FC<{a: number; b: number; title: string; rows: [number, string][]}> = ({a, b, title, rows}) => {
  const t = useT();
  const p = useSpring(a, 15, 150);
  if (t < a || t > b) return null;
  const marks = [a, ...rows.map((r) => r[0]), Math.max(b - 0.4, rows[rows.length - 1][0] + 0.1)];
  const prog = interpolate(t, marks, marks.map((_, i) => i / (marks.length - 1)), clamp);
  return (
    <div style={{position: 'absolute', left: 80, width: 600, top: 1478, padding: '20px 30px 18px', borderRadius: 30, background: 'rgba(255,255,255,.95)', color: '#15181d', boxShadow: '0 26px 55px rgba(0,0,0,.38)', opacity: fade(t, a, b), transform: `translateY(${(1 - p) * 140}px)`}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 700}}>
        <span><span style={{color: '#d97757'}}>✳</span> {title}</span><span style={{color: '#667'}}>{Math.round(prog * 100)}%</span>
      </div>
      <div style={{height: 11, borderRadius: 6, background: '#e4e6ea', margin: '14px 0 12px'}}>
        <div style={{height: 11, borderRadius: 6, width: `${prog * 100}%`, background: '#27c24c'}} />
      </div>
      {rows.map(([at, l]) => <Check key={l} at={at} label={l} />)}
    </div>
  );
};

/* ---------- confetti & hearts ---------- */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 91.7 + k * 17.3) * 43758.5453;
  return x - Math.floor(x);
};
const Confetti: React.FC<{at: number}> = ({at}) => {
  const d = useT() - at;
  if (d < 0 || d > 1.8) return null;
  return (
    <>
      {Array.from({length: 90}, (_, i) => {
        const vx = (rnd(i, 1) - 0.5) * 1100;
        const vy = -500 - rnd(i, 2) * 900;
        const c = ['#ff4d6d', '#ffd23f', '#3ec1ff', '#7ee081', '#c792ff', '#ffffff'][i % 6];
        return <div key={i} style={{position: 'absolute', left: 540 + vx * d, top: 1600 + vy * d + 900 * d * d, width: 16, height: 26, borderRadius: 4, background: c, opacity: interpolate(d, [1.2, 1.8], [1, 0], clamp), transform: `rotate(${d * 600 * (rnd(i, 3) - 0.5) + i * 40}deg)`}} />;
      })}
    </>
  );
};
const Hearts: React.FC<{at: number}> = ({at}) => {
  const t = useT();
  return (
    <>
      {Array.from({length: 11}, (_, i) => {
        const d = t - at - i * 0.09;
        if (d < 0) return null;
        return <div key={i} style={{position: 'absolute', left: 800 + rnd(i, 4) * 190 + Math.sin(d * 5 + i) * 24, top: 1500 - d * (520 + rnd(i, 5) * 300), fontSize: 46 + rnd(i, 6) * 34, opacity: interpolate(d, [0, 0.15, 1.1, 1.5], [0, 1, 1, 0], clamp)}}>❤️</div>;
      })}
    </>
  );
};

export const StyleCopy: React.FC<Timeline> = (tl) => {
  const accent: Record<string, string> = {blue: BLUE, orange: ORANGE};
  const end = tl.duration;
  const span = (x: {a: number; b?: number}) => ({a: x.a, b: x.b ?? end + 1});
  return (
    <AbsoluteFill style={{background: 'black', fontFamily: FONT}}>
      <Footage src={tl.video} zooms={tl.zooms ?? []} />
      <Shade />
      {tl.series ? <Series series={tl.series} /> : null}
      <Headline heads={tl.heads ?? []} accent={accent} />
      {/* the cutout sits above the headlines for text-behind-person */}
      {tl.cutout ? <Footage src={tl.cutout} zooms={tl.zooms ?? []} transparent /> : null}
      {tl.thumbs?.map((x, i) => <Thumbs key={i} {...span(x)} images={x.images} />)}
      {tl.hangs?.map((x, i) => <Hang key={i} {...x} {...span(x)} />)}
      {tl.cards?.map((x, i) => <Card key={i} {...x} {...span(x)} />)}
      {tl.terminals?.map((x, i) => <Terminal key={i} {...x} {...span(x)} />)}
      {tl.pills?.map((x, i) => <Pill key={i} {...x} {...span(x)}>{x.text}</Pill>)}
      {tl.confetti?.map((at) => <Confetti key={at} at={at} />)}
      {tl.hearts?.map((at) => <Hearts key={at} at={at} />)}
    </AbsoluteFill>
  );
};
