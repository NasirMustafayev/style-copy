import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FPS} from '../../fx';
import {DURATION, Reel, SIZE} from './Reel';

registerRoot(() => <Composition id="Reel" component={Reel} width={SIZE[0]} height={SIZE[1]} fps={FPS} durationInFrames={Math.round(DURATION * FPS)} />);
