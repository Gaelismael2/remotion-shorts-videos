import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { PUEBLO_COLORS, seeded } from './palette';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2WorldRule } from './scenes/Scene2WorldRule';
import { Scene3Escalation } from './scenes/Scene3Escalation';
import { Scene4Tension } from './scenes/Scene4Tension';
import { Scene5Climax } from './scenes/Scene5Climax';
import { Scene6TwistAndEnding } from './scenes/Scene6TwistAndEnding';
import { PuebloSubtitles } from './PuebloSubtitles';

export const PuebloPalabrasVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Subtle floating atmospheric dust motes across the dark minimalist canvas
  const ambientDust = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        x: seeded(i * 3 + 1) * 1080,
        y: seeded(i * 5 + 2) * 1920,
        r: 1.2 + seeded(i * 7 + 3) * 2.4,
        speed: 0.35 + seeded(i * 11 + 4) * 0.65,
        phase: seeded(i * 13 + 5) * Math.PI * 2,
      })),
    []
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, ${PUEBLO_COLORS.bgMid} 0%, ${PUEBLO_COLORS.bgDark} 74%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle ambient dust layer */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {ambientDust.map((d, idx) => {
          const y = ((d.y - frame * d.speed) % 1920 + 1920) % 1920;
          const x = d.x + Math.sin(frame * 0.02 + d.phase) * 14;
          const op = 0.08 + 0.1 * Math.sin(frame * 0.04 + d.phase);
          return <circle key={idx} cx={x} cy={y} r={d.r} fill={PUEBLO_COLORS.bone} opacity={op} />;
        })}
      </svg>

      {/* 7 Narrative Scenes Synchronized to Real Voiceover Timestamps */}
      <Scene1Hook frame={frame} />
      <Scene2WorldRule frame={frame} />
      <Scene3Escalation frame={frame} />
      <Scene4Tension frame={frame} />
      <Scene5Climax frame={frame} />
      <Scene6TwistAndEnding frame={frame} />

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 50%, rgba(13,17,23,0) 58%, rgba(8,11,16,0.68) 100%)',
        }}
      />

      {/* Dynamic Word-Level Subtitles (>=280px bottom safe zone) */}
      <PuebloSubtitles frame={frame} />

      {/* Real Spanish Voiceover */}
      <Audio src={staticFile('voiceover.mp3')} />
    </AbsoluteFill>
  );
};
