import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { PUEBLO_SCENES } from '../data/puebloTimestamps';
import { clamp01 } from '../pueblo/palette';
import { Pueblo3DCamera } from '../pueblo3d/Pueblo3DCamera';
import { ViralSubtitles } from '../pueblo3d/ViralSubtitles';
import { createVillageTextures } from './textures';
import { VillageEnvironmentPro } from './VillageEnvironmentPro';
import { Pueblo3DProScene } from './Pueblo3DProScene';

const InnerScenePro: React.FC<{ frame: number }> = ({ frame }) => {
  const textures = useMemo(() => createVillageTextures(), []);
  return (
    <>
      <Pueblo3DCamera frame={frame} />
      <VillageEnvironmentPro frame={frame} textures={textures} />
      <Pueblo3DProScene frame={frame} textures={textures} />
    </>
  );
};

export const PuebloPalabras3DProVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const sunsetT = clamp01(
    frame,
    PUEBLO_SCENES.s6Twist.start - 10,
    PUEBLO_SCENES.s6Twist.start + 55,
    Easing.inOut(Easing.cubic)
  );

  const sunColor = useMemo(() => {
    const day = new THREE.Color('#FFF6DF');
    const golden = new THREE.Color('#F59E0B');
    return day.clone().lerp(golden, sunsetT);
  }, [sunsetT]);

  const ambientColor = useMemo(() => {
    const day = new THREE.Color('#E0F2FE');
    const twilight = new THREE.Color('#60A5FA');
    return day.clone().lerp(twilight, sunsetT);
  }, [sunsetT]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#2B8AE8' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 42, near: 0.1, far: 140, position: [0.35, 2.05, 8.0] }}
        gl={{
          localClippingEnabled: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        {/* Warm Cinema Sunlight + Golden/Cyan Rim Lighting */}
        <ambientLight intensity={0.68 - sunsetT * 0.22} color={ambientColor} />
        <hemisphereLight args={['#BAE6FD', '#4E9F58', 0.52 - sunsetT * 0.22]} />
        <directionalLight
          position={[11, 16, 12]}
          intensity={1.65 - sunsetT * 0.3}
          color={sunColor}
        />
        {/* Crisp Cyan/Golden Rim Light */}
        <directionalLight
          position={[-10, 7, -8]}
          intensity={0.5 + sunsetT * 0.95}
          color={sunsetT > 0.4 ? '#00E5FF' : '#E0F2FE'}
        />

        <InnerScenePro frame={frame} />
      </ThreeCanvas>

      {/* Viral TikTok Yellow Pop Subtitles + Contextual Story HUD */}
      <ViralSubtitles frame={frame} />

      {/* Mastered Voiceover + Procedural Cinema SFX & Emotional Pad */}
      <Audio src={staticFile('voiceover_pixar_mix.mp3')} />
    </AbsoluteFill>
  );
};
