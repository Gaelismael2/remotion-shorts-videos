import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { PUEBLO_SCENES } from '../data/puebloTimestamps';
import { clamp01 } from '../pueblo/palette';
import { TownEnvironment } from './TownEnvironment';
import { Pueblo3DCamera } from './Pueblo3DCamera';
import { Pueblo3DScene } from './Pueblo3DScene';
import { ViralSubtitles } from './ViralSubtitles';

export const PuebloPalabras3DVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Lighting smoothly shifts from bright cheerful daytime sun to warm golden/cyan twilight in Scenes 6-7
  const sunsetT = clamp01(
    frame,
    PUEBLO_SCENES.s6Twist.start - 10,
    PUEBLO_SCENES.s6Twist.start + 55,
    Easing.inOut(Easing.cubic)
  );

  const sunColor = useMemo(() => {
    const day = new THREE.Color('#FFFBEB');
    const golden = new THREE.Color('#FBBF24');
    return day.clone().lerp(golden, sunsetT);
  }, [sunsetT]);

  const ambientColor = useMemo(() => {
    const day = new THREE.Color('#E0F2FE');
    const twilight = new THREE.Color('#38BDF8');
    return day.clone().lerp(twilight, sunsetT);
  }, [sunsetT]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#6EC5FF' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 42, near: 0.1, far: 120, position: [0.35, 1.95, 6.4] }}
        gl={{
          localClippingEnabled: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        {/* Bright Daytime -> Golden/Cyan Sunset Lighting */}
        <ambientLight intensity={0.72 - sunsetT * 0.2} color={ambientColor} />
        <hemisphereLight args={['#BAE6FD', '#22C55E', 0.55 - sunsetT * 0.2]} />
        <directionalLight
          position={[10, 16, 12]}
          intensity={1.55 - sunsetT * 0.25}
          color={sunColor}
        />
        {/* Soft cyan rim light on characters (intensifies in Scene 6-7) */}
        <directionalLight
          position={[-10, 8, -8]}
          intensity={0.45 + sunsetT * 0.9}
          color="#00E5FF"
        />

        <Pueblo3DCamera frame={frame} />
        <TownEnvironment frame={frame} />
        <Pueblo3DScene frame={frame} />
      </ThreeCanvas>

      {/* Viral TikTok Yellow Pop Subtitles + Contextual Top Story Badges */}
      <ViralSubtitles frame={frame} />

      {/* Real Spanish Voiceover */}
      <Audio src={staticFile('voiceover.mp3')} />
    </AbsoluteFill>
  );
};
