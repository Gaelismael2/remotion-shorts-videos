import React from 'react';
import { AbsoluteFill, interpolate, useVideoConfig } from 'remotion';
import { PUEBLO_SCENES, PUEBLO_SUBTITLES } from '../data/puebloTimestamps';
import { BODY_FONT, DISPLAY_FONT, PUEBLO_COLORS } from './palette';

const DANGER_WORDS = new Set([
  'desaparecen.',
  'hola,',
  'gracias,',
  'nombre.',
  'pan',
  'zapatos.',
  'duele.',
  'rompí',
  'libreta.',
  'altavoz',
]);

const WARM_WORDS = new Set([
  'te',
  'quiero.',
  'sonrió',
  'lágrimas…',
  'crepúsculo',
  'bruma',
  'aparecimos.',
]);

export const PuebloSubtitles: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();

  // Hide bottom subtitle box during Scene 7 finale because "¿Tú qué palabra dirías?" is the centerpiece
  if (frame >= PUEBLO_SCENES.s7Ending.start) {
    return null;
  }

  const currentMs = (frame / fps) * 1000;
  const activeChunk = PUEBLO_SUBTITLES.find(
    (c) => currentMs >= c.startMs - 40 && currentMs <= c.endMs
  );

  if (!activeChunk) return null;

  const isWarmScene = frame >= PUEBLO_SCENES.s6Twist.start;
  const fadeIn = interpolate(currentMs, [activeChunk.startMs - 40, activeChunk.startMs + 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(currentMs, [activeChunk.endMs - 90, activeChunk.endMs], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = (1 - fadeIn) * 10;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Safe Zone Bottom: 300px free from bottom (>= 280px requirement) */}
      <div
        style={{
          position: 'absolute',
          bottom: 300,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'center',
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            background: isWarmScene
              ? 'rgba(13, 17, 23, 0.72)'
              : 'rgba(13, 17, 23, 0.84)',
            border: `1.5px solid ${
              isWarmScene ? 'rgba(251, 191, 36, 0.28)' : 'rgba(226, 232, 240, 0.16)'
            }`,
            borderRadius: 20,
            padding: '20px 34px',
            maxWidth: 920,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '8px 14px',
            boxShadow: '0 14px 40px rgba(0, 0, 0, 0.5)',
          }}
        >
          {activeChunk.words.map((w, idx) => {
            const isSpoken = currentMs >= w.startMs - 20;
            const isCurrent = currentMs >= w.startMs - 20 && currentMs <= w.endMs + 90;
            const lower = w.text.toLowerCase();

            let color: string = PUEBLO_COLORS.bone;
            if (isCurrent) {
              if (DANGER_WORDS.has(lower)) {
                color = PUEBLO_COLORS.danger;
              } else if (WARM_WORDS.has(lower) || isWarmScene) {
                color = lower === 'te' || lower === 'quiero.' ? PUEBLO_COLORS.gold : PUEBLO_COLORS.cyan;
              } else {
                color = PUEBLO_COLORS.cyan;
              }
            } else if (!isSpoken) {
              color = 'rgba(226, 232, 240, 0.52)';
            }

            return (
              <span
                key={`${w.startMs}-${idx}`}
                style={{
                  fontFamily: isCurrent ? DISPLAY_FONT : BODY_FONT,
                  fontSize: 42,
                  fontWeight: isCurrent ? 800 : 700,
                  lineHeight: 1.28,
                  color,
                  transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                  textShadow: isCurrent
                    ? `0 0 18px ${color}66`
                    : '0 2px 6px rgba(0,0,0,0.6)',
                  display: 'inline-block',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
