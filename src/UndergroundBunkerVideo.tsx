import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  getStaticFiles,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { COLORS, SCENES, clampProgress } from './config/timeline';
import { CameraRig } from './components/CameraRig';
import { DioramaStructure } from './components/DioramaStructure';
import { TrapdoorAndDesk } from './components/TrapdoorAndDesk';
import { SceneEffects } from './components/SceneEffects';
import { HudOverlay } from './components/HudOverlay';

export const UndergroundBunkerVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Check dynamically if public/voiceover.mp3 is present so adding it requires zero code edits
  const hasVoiceover = useMemo(() => {
    return getStaticFiles().some((f) => f.name === 'voiceover.mp3');
  }, []);

  // Thermal curve: ramps 0 -> 1 in Scene 3 (420..690), cools 1 -> 0 in Scene 4 (690..825)
  const heatRampUp = clampProgress(
    frame,
    SCENES.s3Heat.start + 15,
    SCENES.s3Heat.end - 30,
    Easing.inOut(Easing.quad)
  );
  const heatCoolDown = clampProgress(
    frame,
    SCENES.s4Ventilation.start + 20,
    SCENES.s4Ventilation.start + 140,
    Easing.inOut(Easing.cubic)
  );
  const heatFactor = Math.max(0, Math.min(1, heatRampUp - heatCoolDown));

  // Bunker interior light color transitions smoothly from crisp cool-white/cyan to warm red and back
  const bunkerLightColor = useMemo(() => {
    const clean = new THREE.Color('#BAE6FD');
    const overheated = new THREE.Color(COLORS.problem);
    return clean.clone().lerp(overheated, heatFactor);
  }, [heatFactor]);

  const bunkerLightIntensity = 3.2 + heatFactor * 8.5;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 38, near: 0.1, far: 100, position: [5.0, 4.3, 9.2] }}
        gl={{
          localClippingEnabled: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        {/* Clean dark background & subtle depth fog */}
        <color attach="background" args={[COLORS.bg]} />
        <fog attach="fog" args={[COLORS.bg, 16, 34]} />

        {/* Deterministic Frame-Driven Camera */}
        <CameraRig frame={frame} />

        {/* Studio Engineering Lighting + Cyan Rim Light */}
        <ambientLight intensity={0.48} color="#CBD5E1" />
        <hemisphereLight args={['#E2E8F0', '#0D1117', 0.42]} />

        {/* Primary Key Light */}
        <directionalLight
          position={[7, 11, 8]}
          intensity={1.35}
          color="#F8FAFC"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
        />

        {/* Crisp Cyan Rim Light from back-left */}
        <directionalLight position={[-8, 5, -5]} intensity={1.25} color={COLORS.solution} />
        <pointLight position={[-4.5, -1.6, 3.6]} intensity={2.6} distance={14} color={COLORS.solution} />

        {/* Upper room soft practical fill */}
        <pointLight position={[0.4, 2.35, -0.3]} intensity={2.4} distance={9} color="#E2E8F0" />

        {/* Underground Bunker Interior Dynamic Light (shifts warm red in Scene 3, clean cyan in Scene 4+) */}
        <pointLight
          position={[0.2, -1.65, 0.45]}
          intensity={bunkerLightIntensity}
          distance={10}
          color={bunkerLightColor}
        />

        {/* 3D Diorama Geometry & Animated Effects */}
        <DioramaStructure frame={frame} heatFactor={heatFactor} />
        <TrapdoorAndDesk frame={frame} heatFactor={heatFactor} />
        <SceneEffects frame={frame} heatFactor={heatFactor} />
      </ThreeCanvas>

      {/* Bold Sans-Serif HUD Overlays & Safe-Zone Subtitles */}
      <HudOverlay frame={frame} />

      {/* Optional Voiceover Audio (auto-enabled if public/voiceover.mp3 exists) */}
      {hasVoiceover && <Audio src={staticFile('voiceover.mp3')} />}
    </AbsoluteFill>
  );
};
