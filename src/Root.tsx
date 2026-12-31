import React from 'react';
import { Composition } from 'remotion';
import { UltimaMentiraVideo } from './mentira/Video';
import { FPS, TOTAL } from './mentira/timing';
import { PuebloPalabras3DProVideo } from './pueblo3dpro/PuebloPalabras3DProVideo';
import { PuebloPalabrasPixarVideo } from './pixar/PuebloPalabrasPixarVideo';
import { PuebloPalabras3DVideo } from './pueblo3d/PuebloPalabras3DVideo';
import { PuebloPalabrasVideo } from './pueblo/PuebloPalabrasVideo';
import { PUEBLO_CONFIG } from './data/puebloTimestamps';
import { UndergroundBunkerVideo } from './UndergroundBunkerVideo';
import { VIDEO_CONFIG } from './config/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UltimaMentira"
        component={UltimaMentiraVideo}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="PuebloPalabras3DProShort"
        component={PuebloPalabras3DProVideo}
        durationInFrames={PUEBLO_CONFIG.durationInFrames}
        fps={PUEBLO_CONFIG.fps}
        width={PUEBLO_CONFIG.width}
        height={PUEBLO_CONFIG.height}
      />
      <Composition
        id="PuebloPalabrasPixarShort"
        component={PuebloPalabrasPixarVideo}
        durationInFrames={PUEBLO_CONFIG.durationInFrames}
        fps={PUEBLO_CONFIG.fps}
        width={PUEBLO_CONFIG.width}
        height={PUEBLO_CONFIG.height}
      />
      <Composition
        id="PuebloPalabras3DShort"
        component={PuebloPalabras3DVideo}
        durationInFrames={PUEBLO_CONFIG.durationInFrames}
        fps={PUEBLO_CONFIG.fps}
        width={PUEBLO_CONFIG.width}
        height={PUEBLO_CONFIG.height}
      />
      <Composition
        id={PUEBLO_CONFIG.id}
        component={PuebloPalabrasVideo}
        durationInFrames={PUEBLO_CONFIG.durationInFrames}
        fps={PUEBLO_CONFIG.fps}
        width={PUEBLO_CONFIG.width}
        height={PUEBLO_CONFIG.height}
      />
      <Composition
        id={VIDEO_CONFIG.id}
        component={UndergroundBunkerVideo}
        durationInFrames={VIDEO_CONFIG.durationInFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};
