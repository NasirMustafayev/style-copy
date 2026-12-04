// Faceless starter (motion graphics, interface, kinetic type; no person). REWRITE it from the style sheet:
// one Shot per reference section, with the script the user confirmed. Every EXAMPLE string must go.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  AnimText, Cam, CycleText, EndCard, FPS, PillPair, PromptBox, RgbSplit, SANS, Shots, SoftBg, Strobe, WordTiles, upper, useFonts,
} from '../../fx';

export const DURATION = 12; // seconds
export const SIZE: [number, number] = [1920, 1080]; // match the reference: [1080, 1920] for vertical
const LANG = 'az';
const U = (s: string) => upper(s, LANG);

export const Reel: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ready = useFonts();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{background: '#f6f5f8', overflow: 'hidden'}}>
      <Shots t={t} shots={[
        {at: 0, node: (d) => (
          <Cam t={d} keys={[[0, 1], [1.6, 1], [2.4, 2, -600, -100]]} ease="snap">
            <AbsoluteFill style={{background: '#f6f5f8'}} />
            <PromptBox d={d} cmd="/example" text="example prompt" typeAt={0.4} />
          </Cam>
        )},
        {at: 2.6, cut: 'whip', node: (d) => (
          <>
            <Strobe t={d} />
            <RgbSplit px={10}><AnimText d={d} text="EXAMPLE" y={360} size={280} font={SANS} weight={800} mode="blur" style={{fontStyle: 'italic'}} /></RgbSplit>
          </>
        )},
        {at: 4.2, cut: 'dipWhite', node: (d) => <CycleText d={d} items={[{at: 0, text: 'Example step…', hi: 'step'}, {at: 0.8, text: 'Example step two…'}]} />},
        {at: 6.0, cut: 'blur', node: (d) => (
          <>
            <SoftBg t={d} />
            <AnimText d={d} text="Example" y={380} size={200} font={SANS} weight={800} color="#1c1b3a" mode="scramble" colors={['#7a5cff', '#ff4f7b', '#ffb02e']} />
            <PillPair d={d - 0.8} top="Example" bottom="example" x={80} y={760} />
          </>
        )},
        {at: 8.5, cut: 'shrink', node: (d) => <WordTiles d={d} words={['Example', 'words', 'here']} />},
        {at: 10.5, cut: 'dipWhite', node: (d) => <EndCard d={d} lines={[U('example'), U('example')]} />},
      ]} />
    </AbsoluteFill>
  );
};
