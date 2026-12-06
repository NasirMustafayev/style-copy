// Objects, cards and whole-screen set pieces. d = seconds since the element started.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COND, EMOJI, H, TextLayer, Track, W, fit, headAt, ip, out, project, rnd, sp} from './kit';
import {Box, Footage, Person} from './sets';
import {GlowTitle, Label} from './text';

/** full-screen retro red TV with a header and up to two tilted tape labels */
export const TvScene: React.FC<{d: number; title: string; tapes: [number, string][]}> = ({d, title, tapes}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#030000'}}>
      <Box s={ip(d, [0, 0.45, 1.7], [0.82, 1.0, 1.12], out)} o={[540, 940]}>
        <div style={{position: 'absolute', left: 105, top: 610, width: 870, height: 640, borderRadius: '70px / 90px', background: 'radial-gradient(ellipse at 50% 55%, #b3140f 0%, #6d0806 52%, #240101 100%)', boxShadow: '0 0 140px 20px rgba(150,10,5,.55), inset 0 0 70px rgba(0,0,0,.75), 0 0 0 5px #3b0504'}} />
        {[250, 780].map((x, i) => <div key={x} style={{position: 'absolute', left: x, top: 1245, width: 44, height: 120, background: 'linear-gradient(#3a0605,#080000)', transform: `rotate(${i ? -22 : 22}deg)`}} />)}
        <GlowTitle d={d} text={title} y={520} width={820} />
        {tapes.slice(0, 2).map(([at, s], i) => <Label key={s} d={d - at} text={s} x={540} y={880 + i * 225} r={i ? 5 : -8} size={180} width={760} background="linear-gradient(180deg,#ffca5c,#f08a1d)" color="#2b0600" glow="rgba(255,130,20,.75)" />)}
      </Box>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 4px, rgba(0,0,0,.34) 4px 7px)'}} />
      {f % 11 < 2 && <div style={{position: 'absolute', top: 300 + rnd(f) * 1200, width: W, height: 4, background: 'rgba(255,60,60,.75)', boxShadow: '0 0 20px red'}} />}
    </AbsoluteFill>
  );
};

/** thin rotating square that locks onto the head */
export const HeadFrame: React.FC<{d: number; len: number; track: Track; s?: number; o?: [number, number]; color?: string}> = ({d, len, track, s = 1, o, color = 'rgba(255,70,90,.85)'}) => {
  const f = useCurrentFrame();
  const h = headAt(track, f);
  const [x, y] = project(h.x, h.top + h.w * 0.75, s, o);
  const p = ip(d, [0, 0.8], [0, 1], out);
  const size = h.w * (2 - 0.45 * p) * s;
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, border: `4px solid ${color}`, boxShadow: `0 0 14px ${color}`, transform: `rotate(${52 - 62 * p + (d - 0.8) * 9}deg)`, opacity: ip(d, [0, 0.1, len - 0.2, len], [0, 1, 1, 0])}} />;
};

export type CardItem = {src: string; at: number; x: number; y: number; w: number; h: number; label?: string; filter?: string};
/** floating picture cards (stills taken from the user's own clip). t = current time. */
export const PhotoCards: React.FC<{t: number; items: CardItem[]}> = ({t, items}) => (
  <TextLayer>
    {items.map((c, k) => {
      const p = sp(t - c.at);
      return p > 0 ? (
        <div key={k} style={{position: 'absolute', left: c.x, top: c.y + Math.sin(t * 3 + k * 2) * 9, width: c.w, height: c.h, overflow: 'hidden', transform: `perspective(900px) rotateY(${(1 - p) * 80 - 9}deg) scale(${p})`, boxShadow: '0 22px 40px rgba(0,0,0,.55)', border: '3px solid rgba(255,255,255,.85)', background: '#111'}}>
          <Img src={staticFile(c.src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: c.filter}} />
          {c.label ? <div style={{position: 'absolute', bottom: 2, width: '100%', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: COND, fontWeight: 700, fontSize: fit(c.label, c.w - 14, 36), color: 'white', textShadow: '0 2px 8px black'}}>{c.label}</div> : null}
        </div>
      ) : null;
    })}
  </TextLayer>
);

/** spinning star sticker with an emoji and two words */
export const StarSticker: React.FC<{d: number; emoji: string; top: string; bottom?: string; bottomAt?: number; x?: number; y?: number; size?: number}> = ({d, emoji, top, bottom, bottomAt = 0.8, x = 0, y = 90, size = 520}) => {
  const p = sp(d, 11, 150);
  const pts = Array.from({length: 14}, (_, i) => {
    const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 150 + rnd(i) * 25 : 255 + rnd(i, 2) * 40;
    return `${300 + r * Math.cos(a)},${300 + r * Math.sin(a)}`;
  }).join(' ');
  const word: React.CSSProperties = {position: 'absolute', width: 600, textAlign: 'center', fontFamily: COND, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,.75), 0 0 4px rgba(0,0,0,.6)'};
  return (
    <TextLayer>
      <div style={{position: 'absolute', left: x, top: y, width: 600, height: 600, transformOrigin: '0 0', transform: `scale(${size / 600})`}}>
        <div style={{width: 600, height: 600, transform: `scale(${p}) rotate(${(1 - p) * -120 + Math.sin(d * 2.4) * 3}deg)`}}>
          <svg width="600" height="600" style={{position: 'absolute', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.4))'}}><polygon points={pts} fill="#ffe014" stroke="#fff7b0" strokeWidth="7" /></svg>
          <div style={{position: 'absolute', width: 600, textAlign: 'center', top: 185, fontSize: 190, fontFamily: EMOJI, transform: `scale(${1 + 0.08 * Math.sin(d * 11)})`}}>{emoji}</div>
          <div style={{...word, top: 70, fontSize: fit(top, 420, 112), color: 'white', transform: 'rotate(-18deg)'}}>{top}</div>
          {bottom ? <div style={{...word, top: 400, fontSize: fit(bottom, 400, 112), color: '#fff36a', transform: 'rotate(-8deg)', opacity: ip(d, [bottomAt, bottomAt + 0.13], [0, 1])}}>{bottom}</div> : null}
        </div>
      </div>
    </TextLayer>
  );
};

/** the shot shrinks into a glowing card on black; add GlowTitle above and ScriptLine below */
export const InsetCard: React.FC<{d: number; len: number; children: React.ReactNode}> = ({d, len, children}) => {
  const p = ip(d, [0, 0.3], [0, 1], out);
  return (
    <AbsoluteFill style={{background: '#050101'}}>
      <AbsoluteFill style={{background: 'radial-gradient(420px 300px at 2% 30%, rgba(130,8,8,.55), transparent), radial-gradient(420px 380px at 100% 68%, rgba(130,8,8,.5), transparent)'}} />
      <Box s={ip(d, [0, 0.3, Math.max(len, 0.4)], [0.9, 1, 1.06], out)} o={[540, 960]}>
        <div style={{position: 'absolute', left: 190, top: 390, width: 700, height: 1060, borderRadius: 28, overflow: 'hidden', border: '2px solid rgba(255,220,200,.35)', boxShadow: '0 40px 100px rgba(0,0,0,.9), 0 0 60px rgba(150,30,10,.3)', filter: `blur(${(1 - p) * 20}px) brightness(${2.2 - 1.2 * p})`}}>
          <div style={{position: 'absolute', left: -190, top: -390, width: W, height: H}}>{children}</div>
          <AbsoluteFill style={{boxShadow: 'inset 0 0 130px 30px rgba(0,0,0,.65)'}} />
        </div>
      </Box>
    </AbsoluteFill>
  );
};

/** picture cards orbiting the person, passing behind and in front */
export const Orbit: React.FC<{d: number; track: Track; images: string[]; y?: number}> = ({d, track, images, y = 1260}) => {
  const cards = [0, 1, 2, 3, 4].map((i) => {
    const a = d * 2.6 + (i * Math.PI * 2) / 5;
    const depth = Math.sin(a);
    return {depth, el: (
      <div key={i} style={{position: 'absolute', left: 540 + 440 * Math.cos(a) - 105, top: y + 150 * depth - 170, width: 210, height: 340, borderRadius: 30, overflow: 'hidden', border: '5px solid rgba(255,255,255,.92)', boxShadow: '0 20px 45px rgba(0,0,0,.55)', transform: `scale(${(0.82 + 0.24 * depth) * sp(d - i * 0.05)})`}}>
        <Img src={staticFile(images[i % images.length])} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
    )};
  });
  return (
    <>
      <Footage />
      {cards.filter((c) => c.depth < 0).map((c) => c.el)}
      <Person track={track} />
      <TextLayer>{cards.filter((c) => c.depth >= 0).map((c) => c.el)}</TextLayer>
    </>
  );
};

/** wall of picture tiles popping in behind the person */
export const CardWall: React.FC<{d: number; track: Track; images: string[]}> = ({d, track, images}) => (
  <>
    <AbsoluteFill style={{background: '#101312'}} />
    <Box s={ip(d, [0, 1.1], [1.18, 1.02])}>
      {Array.from({length: 35}, (_, i) => {
        const p = sp(d - rnd(i) * 0.45);
        return (
          <div key={i} style={{position: 'absolute', left: (i % 5) * 220 - 8, top: Math.floor(i / 5) * 278 - 20 + (i % 2) * 22, width: 212, height: 268, overflow: 'hidden', borderRadius: 8, opacity: p * 0.68, transform: `scale(${p})`}}>
            <Img src={staticFile(images[(i * 3 + Math.floor(i / 5)) % images.length])} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + rnd(i, 4) * 0.7})`}} />
          </div>
        );
      })}
    </Box>
    <Person track={track} filter="drop-shadow(0 0 40px rgba(0,0,0,.85))" />
  </>
);

/** the picture pulls back into a rounded frame while the person breaks out of its top edge */
export const FrameBreak: React.FC<{d: number; track: Track}> = ({d, track}) => {
  const k = ip(d, [0.05, 0.4], [0, 1], out);
  return (
    <>
      <Footage filter={`blur(${k * 38}px) brightness(${1 - k * 0.6})`} />
      <Box s={1 - 0.14 * k} o={[540, 1300]}>
        <AbsoluteFill style={{clipPath: `inset(${k * 860}px ${k * 150}px ${k * 90}px ${k * 150}px round ${k * 52}px)`}}><Footage /></AbsoluteFill>
        <div style={{position: 'absolute', left: 150 * k, right: 150 * k, top: 860 * k, bottom: 90 * k, borderRadius: 52 * k, border: `${5 * k}px solid rgba(255,255,255,.55)`, boxShadow: '0 40px 90px rgba(0,0,0,.6)'}} />
        <AbsoluteFill style={{clipPath: `inset(0px ${k * 60}px ${k * 90}px ${k * 60}px)`}}><Person track={track} /></AbsoluteFill>
      </Box>
    </>
  );
};
