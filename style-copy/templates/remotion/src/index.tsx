import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/noto-color-emoji';
import {StyleCopy} from './StyleCopy';
import type {Timeline} from './types';

const empty: Timeline = {duration: 1, fps: 30, video: 'user.mp4'};

registerRoot(() => (
  <Composition
    id="StyleCopy"
    component={StyleCopy}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={30}
    defaultProps={empty}
    calculateMetadata={({props}) => ({fps: props.fps, durationInFrames: Math.round(props.duration * props.fps)})}
  />
));
