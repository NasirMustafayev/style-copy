// Starter edit for a person on camera. REWRITE it from the reference's style sheet: one Shot per section,
// with the user's own words and times, the reference's transition on every cut (Shots), its camera moves
// (Cam) and its letter animations (AnimText). Every EXAMPLE string must be replaced. Write new effects
// here when none in ../../fx fits.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  AnimText, ArcText, Box, Cam, CurvedWord, DimRoom, DrawPath, FPS, FlashIn, GlowTitle, HeroWord, InsetCard, Label,
  Layered, Person, ScriptLine, Shots, StarSticker, Track, TvScene, Vignette, WordStack, WordWall, headAt, upper, useFonts,
} from '../../fx';
import head from './head.json';

export const DURATION = 12; // seconds: the length of user.mp4
export const SIZE: [number, number] = [1080, 1920]; // [1920, 1080] for a horizontal video
const LANG = 'az';
const track = head as Track;
const U = (s: string) => upper(s, LANG);
const WALL = ['example one', 'example two', 'example three', 'example four', 'example five'].map(U);

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ready = useFonts();
  if (!ready) return null;
  const wall = <WordWall words={WALL} />;
  const h = headAt(track, f);
  const face: [number, number] = [h.x, h.eyes];

  return (
    <AbsoluteFill style={{background: 'black', overflow: 'hidden'}}>
      <Shots t={t} shots={[
        {at: 0, node: () => <FlashIn track={track} backdrop={wall} />},
        {at: 0.5, cut: 'flash', len: 0.16, node: (d) => (
          <>
            <Cam t={d} keys={[[0, 1.0], [1.2, 1.06]]} o={[540, 1300]}>
              <Layered track={track} backdrop={wall} behind={<HeroWord d={d - 0.1} text={U('example')} select />} />
            </Cam>
            <CurvedWord d={d - 0.5} text="example line" />
          </>
        )},
        {at: 1.7, cut: 'glitch', node: (d) => <TvScene d={d} title={U('example')} tapes={[[0.3, U('example')]]} />},
        {at: 3.2, cut: 'flash', node: (d) => (
          <>
            {/* smooth push, then a snap punch-in on the face */}
            <Cam t={d} keys={[[0, 1.0], [0.5, 1.03], [0.65, 1.32], [2.0, 1.38]]} ease="snap" o={face}>
              <Layered track={track} backdrop={wall} />
            </Cam>
            <DrawPath d={d - 0.7} path={`M ${h.x - 330} ${h.top + 40} C ${h.x - 380} ${h.top - 260}, ${h.x + 380} ${h.top - 280}, ${h.x + 330} ${h.top + 60}`} />
            <WordStack d={d} y={1430} lines={[[0.05, U('example')], [0.5, U('example')]]} />
          </>
        )},
        {at: 5.4, cut: 'zoom', node: (d) => (
          <>
            <Cam t={d} keys={[[0, 1.15], [1.4, 1.22]]} o={[0, 900]}>
              <Layered track={track} />
            </Cam>
            <StarSticker d={d} emoji="❤️" top={U('example')} bottom={U('example')} />
          </>
        )},
        {at: 6.8, cut: 'flash', node: (d) => (
          <>
            <Cam t={d} keys={[[0, 1.0], [1.4, 1.06]]}>
              <Layered track={track} backdrop={wall} behind={<AnimText d={d - 0.1} text={U('example')} y={80} size={300} mode="pop" color="#8f141a" />} />
            </Cam>
            <Label d={d} text={U('example')} x={230} y={420} />
          </>
        )},
        {at: 8.2, cut: 'blur', len: 0.35, node: (d) => (
          <>
            <InsetCard d={d} len={1.4}><DimRoom /><Box s={0.84} o={[560, 1920]}><Person track={track} filter="brightness(.7) sepia(.25)" /></Box></InsetCard>
            <GlowTitle d={d} text={U('example')} y={230} reveal={0.4} color="#c23c42" />
            <ScriptLine d={d - 0.4} text="example?" />
          </>
        )},
        {at: 9.6, cut: 'blur', len: 0.4, node: (d) => (
          <>
            <Cam t={d} keys={[[0, 1.0], [2.4, 1.06]]}><DimRoom /><Person track={track} filter="brightness(.72) sepia(.25)" /></Cam>
            <Vignette />
            <ArcText d={d} text="example" path={`M ${h.x - 470} ${h.eyes} Q ${h.x - 380} ${h.top - 190} ${h.x - 40} ${h.top - 110}`} />
            <AnimText d={d - 0.5} text={U('example')} y={1480} size={150} mode="type" caret />
          </>
        )},
      ]} />
    </AbsoluteFill>
  );
};
