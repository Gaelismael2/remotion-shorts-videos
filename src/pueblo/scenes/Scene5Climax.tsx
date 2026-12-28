import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../../data/puebloTimestamps';
import { BODY_FONT, DISPLAY_FONT, PUEBLO_COLORS, clamp01, sceneEnvelope, seeded } from '../palette';

export const Scene5Climax: React.FC<{ frame: number }> = ({ frame }) => {
  const { start, end } = PUEBLO_SCENES.s5Climax;
  const env = sceneEnvelope(frame, start, end, 14, 14);
  if (env <= 0.001) return null;

  const enter = clamp01(frame, start, start + 26, Easing.out(Easing.cubic));

  // Loudspeaker ignites bright crimson red right at "miré el altavoz que ya se estaba encendiendo"
  const speakerIgnite = clamp01(
    frame,
    PUEBLO_CUES.s5LoudspeakerRed - 6,
    PUEBLO_CUES.s5LoudspeakerRed + 36,
    Easing.out(Easing.cubic)
  );
  const alarmBlink =
    speakerIgnite > 0.05 ? 0.5 + 0.5 * Math.sin((frame - PUEBLO_CUES.s5LoudspeakerRed) * 0.55) : 0;

  // Notebook splits cleanly in half right on "y rompí mi libreta" (f=1507)
  const tearT = clamp01(
    frame,
    PUEBLO_CUES.s5TearNotebook,
    PUEBLO_CUES.s5TearNotebook + 38,
    Easing.out(Easing.cubic)
  );
  const tearFlash =
    frame >= PUEBLO_CUES.s5TearNotebook && frame < PUEBLO_CUES.s5TearNotebook + 14
      ? 1 - (frame - PUEBLO_CUES.s5TearNotebook) / 14
      : 0;

  const leftDx = -tearT * 175;
  const leftDy = tearT * 95;
  const leftRot = -tearT * 22;

  const rightDx = tearT * 175;
  const rightDy = tearT * 105;
  const rightRot = tearT * 24;

  // Loose torn pages fluttering away
  const loosePages = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => ({
        vx: (seeded(i * 5 + 1) - 0.5) * 420,
        vy: -90 + seeded(i * 7 + 2) * 240,
        rot: (seeded(i * 11 + 3) - 0.5) * 140,
        w: 44 + seeded(i * 13) * 34,
        h: 58 + seeded(i * 17) * 40,
      })),
    []
  );

  // Subtle heartbeat zoom before tear
  const tensionScale = interpolate(speakerIgnite, [0, 1], [1, 1.045]);

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="s5AlarmGlow" cx="50%" cy="24%" r="52%">
            <stop
              offset="0%"
              stopColor={PUEBLO_COLORS.danger}
              stopOpacity={0.05 + speakerIgnite * (0.34 + alarmBlink * 0.16)}
            />
            <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="s5RedBeam" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor={PUEBLO_COLORS.danger}
              stopOpacity={speakerIgnite * (0.32 + alarmBlink * 0.15)}
            />
            <stop offset="100%" stopColor={PUEBLO_COLORS.danger} stopOpacity={0} />
          </linearGradient>
        </defs>

        <rect width={1080} height={1920} fill="url(#s5AlarmGlow)" />

        {/* Red warning beam sweeping down from loudspeaker */}
        {speakerIgnite > 0.02 && (
          <polygon points="440,445 640,445 960,1450 120,1450" fill="url(#s5RedBeam)" />
        )}

        {/* ===================== LOUDSPEAKER IGNITING IN RED ===================== */}
        <g transform={`translate(540, ${410 - (1 - enter) * 30})`}>
          <rect x={-10} y={-200} width={20} height={200} rx={6} fill="#334155" />

          {/* Red alert rings */}
          {speakerIgnite > 0.02 &&
            [0, 1, 2].map((idx) => {
              const t = ((frame * 0.042 + idx * 0.33) % 1);
              const r = 75 + t * 280;
              return (
                <circle
                  key={idx}
                  cx={0}
                  cy={0}
                  r={r}
                  fill="none"
                  stroke={PUEBLO_COLORS.danger}
                  strokeWidth={4}
                  opacity={(1 - t) * speakerIgnite * 0.8}
                />
              );
            })}

          <rect
            x={-48}
            y={-30}
            width={96}
            height={60}
            rx={12}
            fill="#1E293B"
            stroke={speakerIgnite > 0.2 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
            strokeWidth={3}
          />
          <path
            d="M -48 -16 L -156 -56 L -156 62 L -48 20 Z"
            fill={speakerIgnite > 0.2 ? 'rgba(255, 77, 77, 0.22)' : '#1E293B'}
            stroke={speakerIgnite > 0.2 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <path
            d="M 48 -16 L 156 -56 L 156 62 L 48 20 Z"
            fill={speakerIgnite > 0.2 ? 'rgba(255, 77, 77, 0.22)' : '#1E293B'}
            stroke={speakerIgnite > 0.2 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />

          {/* Bright glowing red core LED */}
          <circle
            cx={0}
            cy={0}
            r={14 + alarmBlink * 4}
            fill={PUEBLO_COLORS.danger}
            opacity={0.35 + speakerIgnite * 0.65}
          />
        </g>

        {/* ===================== CENTRAL NOTEBOOK SPLITTING CLEANLY IN HALF ===================== */}
        <g transform={`translate(540, 1080) scale(${tensionScale}) translate(-540, -1080)`}>
          {/* LEFT HALF OF NOTEBOOK */}
          <g
            transform={`translate(${leftDx}, ${leftDy}) rotate(${leftRot}, 540, 1080)`}
            opacity={1 - tearT * 0.35}
          >
            {/* Jagged torn inner right edge */}
            <path
              d="M 245 815 Q 245 790 270 790 L 538 790 L 526 860 L 542 935 L 524 1015 L 540 1095 L 526 1180 L 540 1265 L 528 1350 L 538 1370 L 270 1370 Q 245 1370 245 1345 Z"
              fill={PUEBLO_COLORS.surface}
              stroke={PUEBLO_COLORS.bone}
              strokeOpacity={0.55}
              strokeWidth={3}
            />
            {/* Faint crossed-out words on left half */}
            {[940, 1060, 1180].map((y, idx) => (
              <g key={idx} opacity={0.45}>
                <rect x={295} y={y} width={185} height={14} rx={7} fill={PUEBLO_COLORS.bone} />
                <line x1={288} y1={y + 7} x2={495} y2={y + 4} stroke={PUEBLO_COLORS.danger} strokeWidth={5} />
              </g>
            ))}
            <text
              x={390}
              y={875}
              textAnchor="middle"
              fill={PUEBLO_COLORS.muted}
              fontFamily={BODY_FONT}
              fontWeight={700}
              fontSize={20}
              letterSpacing={4}
            >
              REGLAS
            </text>
          </g>

          {/* RIGHT HALF OF NOTEBOOK */}
          <g
            transform={`translate(${rightDx}, ${rightDy}) rotate(${rightRot}, 540, 1080)`}
            opacity={1 - tearT * 0.35}
          >
            <path
              d="M 542 790 L 810 790 Q 835 790 835 815 L 835 1345 Q 835 1370 810 1370 L 542 1370 L 532 1350 L 544 1265 L 530 1180 L 544 1095 L 528 1015 L 546 935 L 530 860 Z"
              fill={PUEBLO_COLORS.surface}
              stroke={PUEBLO_COLORS.bone}
              strokeOpacity={0.55}
              strokeWidth={3}
            />
            {[940, 1060, 1180].map((y, idx) => (
              <g key={idx} opacity={0.45}>
                <rect x={590} y={y} width={185} height={14} rx={7} fill={PUEBLO_COLORS.bone} />
                <line x1={582} y1={y + 7} x2={786} y2={y + 4} stroke={PUEBLO_COLORS.danger} strokeWidth={5} />
              </g>
            ))}
            <text
              x={690}
              y={875}
              textAnchor="middle"
              fill={PUEBLO_COLORS.muted}
              fontFamily={BODY_FONT}
              fontWeight={700}
              fontSize={20}
              letterSpacing={4}
            >
              SILENCIO
            </text>
          </g>

          {/* Crisp luminous tear flash straight down the center seam */}
          {tearFlash > 0.01 && (
            <line
              x1={540}
              y1={750}
              x2={540}
              y2={1410}
              stroke={PUEBLO_COLORS.bone}
              strokeWidth={8 * tearFlash}
              opacity={tearFlash}
              strokeLinecap="round"
            />
          )}

          {/* Fluttering torn paper fragments */}
          {tearT > 0.02 &&
            loosePages.map((p, idx) => (
              <rect
                key={idx}
                x={540 + p.vx * tearT - p.w / 2}
                y={1080 + p.vy * tearT - p.h / 2}
                width={p.w}
                height={p.h}
                rx={4}
                fill={PUEBLO_COLORS.bone}
                opacity={(1 - tearT) * 0.72}
                transform={`rotate(${p.rot * tearT}, ${540 + p.vx * tearT}, ${1080 + p.vy * tearT})`}
              />
            ))}
        </g>

        {/* Quiet status caption above speaker (inside >=120px top safe zone) */}
        {speakerIgnite > 0.15 && (
          <text
            x={540}
            y={165}
            textAnchor="middle"
            fill={PUEBLO_COLORS.danger}
            fontFamily={DISPLAY_FONT}
            fontWeight={800}
            fontSize={30}
            letterSpacing={8}
            opacity={speakerIgnite * (0.65 + alarmBlink * 0.35)}
          >
            ALTAVOZ ACTIVADO
          </text>
        )}
      </svg>
    </AbsoluteFill>
  );
};
