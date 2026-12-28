import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../../data/puebloTimestamps';
import { DISPLAY_FONT, PUEBLO_COLORS, clamp01, sceneEnvelope, seeded } from '../palette';

interface Particle {
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  r: number;
  isRed: boolean;
  delay: number;
}

const SilhouetteFigure: React.FC<{
  x: number;
  y: number;
  flip?: boolean;
  opacity: number;
  glowRed: number;
}> = ({ x, y, flip = false, opacity, glowRed }) => {
  if (opacity <= 0.005) return null;
  const fill = glowRed > 0.5 ? '#FF7070' : PUEBLO_COLORS.bone;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`}
      opacity={opacity}
    >
      {/* Subtle floor shadow */}
      <ellipse cx={0} cy={272} rx={72} ry={14} fill="rgba(0,0,0,0.45)" />
      {/* Minimalist sculpted human silhouette */}
      <circle cx={0} cy={-188} r={44} fill={fill} />
      <path
        d="M -52 -128 C -52 -152, 52 -152, 52 -128 L 62 32 C 63 50, 44 56, 36 52 L 32 252 C 32 266, 8 266, 8 252 L 4 86 L -4 86 L -8 252 C -8 266, -32 266, -32 252 L -36 52 C -44 56, -63 50, -62 32 Z"
        fill={fill}
      />
      {/* Subtle rim edge */}
      <circle
        cx={0}
        cy={-188}
        r={44}
        fill="none"
        stroke={glowRed > 0.2 ? PUEBLO_COLORS.danger : '#FFFFFF'}
        strokeWidth={2}
        opacity={0.35 + glowRed * 0.65}
      />
    </g>
  );
};

export const Scene1Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const { start, end } = PUEBLO_SCENES.s1Hook;
  const env = sceneEnvelope(frame, start, end, 10, 12);
  if (env <= 0.001) return null;

  // Silhouettes walk gently into frame
  const enterT = clamp01(frame, 0, 42, Easing.out(Easing.cubic));
  const leftX = interpolate(enterT, [0, 1], [190, 295]);
  const rightX = interpolate(enterT, [0, 1], [890, 785]);
  const breathe = Math.sin(frame * 0.07) * 4;

  // "HOLA" floats in at cue s1WordHola (f=66), flashes red (f=112..148)
  const wordIn = clamp01(frame, PUEBLO_CUES.s1WordHola - 12, PUEBLO_CUES.s1WordHola + 14, Easing.out(Easing.back(1.3)));
  const dangerPhase = clamp01(frame, 108, PUEBLO_CUES.s1Disappear, Easing.inOut(Easing.quad));
  const flashWave =
    frame >= 112 && frame < PUEBLO_CUES.s1Disappear + 8
      ? 0.5 + 0.5 * Math.sin((frame - 112) * 0.9)
      : 0;

  // Disintegration triggered right on "desaparecen" (f=148)
  const shatterT = clamp01(frame, PUEBLO_CUES.s1Disappear, end - 4, Easing.out(Easing.quad));
  const figureOpacity = 1 - clamp01(frame, PUEBLO_CUES.s1Disappear - 2, PUEBLO_CUES.s1Disappear + 12);
  const wordOpacity = wordIn * (1 - clamp01(frame, PUEBLO_CUES.s1Disappear, PUEBLO_CUES.s1Disappear + 10));

  // Generate 96 deterministic particles emerging from left silhouette, right silhouette, and center word
  const particles = useMemo<Particle[]>(() => {
    const list: Particle[] = [];
    for (let i = 0; i < 96; i++) {
      const group = i % 3;
      const cx = group === 0 ? 295 : group === 1 ? 785 : 540;
      const cy = group === 2 ? 770 : 920;
      const spreadX = group === 2 ? 150 : 62;
      const spreadY = group === 2 ? 42 : 210;
      const x0 = cx + (seeded(i * 3 + 1) - 0.5) * 2 * spreadX;
      const y0 = cy + (seeded(i * 3 + 2) - 0.5) * 2 * spreadY;
      const angle = seeded(i * 5 + 3) * Math.PI * 2;
      const speed = 90 + seeded(i * 7 + 4) * 260;
      list.push({
        x0,
        y0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90 - seeded(i * 11) * 140,
        r: 2.5 + seeded(i * 13) * 5.5,
        isRed: group === 2 || seeded(i * 17) > 0.52,
        delay: seeded(i * 19) * 0.16,
      });
    }
    return list;
  }, []);

  const isRedWord = dangerPhase > 0.25;
  const wordColor = isRedWord ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone;

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="s1DangerGlow" cx="50%" cy="46%" r="48%">
            <stop
              offset="0%"
              stopColor={PUEBLO_COLORS.danger}
              stopOpacity={0.1 + dangerPhase * 0.26 + flashWave * 0.14}
            />
            <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Atmospheric tension glow */}
        <rect width={1080} height={1920} fill="url(#s1DangerGlow)" />

        {/* Subtle minimalist floor horizon line */}
        <line
          x1={110}
          y1={1225}
          x2={970}
          y2={1225}
          stroke={PUEBLO_COLORS.bone}
          strokeOpacity={0.14}
          strokeWidth={2}
        />

        {/* Expanding red alert rings around "HOLA" before disappearance */}
        {dangerPhase > 0.05 &&
          [0, 1, 2].map((idx) => {
            const t = ((frame * 0.045 + idx * 0.33) % 1);
            const r = 65 + t * 290;
            const op = (1 - t) * dangerPhase * (1 - shatterT * 0.85) * 0.65;
            return (
              <circle
                key={idx}
                cx={540}
                cy={770}
                r={r}
                fill="none"
                stroke={PUEBLO_COLORS.danger}
                strokeWidth={3}
                opacity={op}
              />
            );
          })}

        {/* Two minimalist silhouettes facing each other */}
        <SilhouetteFigure
          x={leftX}
          y={950 + breathe}
          opacity={figureOpacity}
          glowRed={dangerPhase * (0.4 + flashWave * 0.6)}
        />
        <SilhouetteFigure
          x={rightX}
          y={950 - breathe}
          flip
          opacity={figureOpacity}
          glowRed={dangerPhase * (0.4 + flashWave * 0.6)}
        />

        {/* Floating word "HOLA" between both silhouettes */}
        {wordOpacity > 0.01 && (
          <g
            transform={`translate(540, ${770 - wordIn * 14}) scale(${0.82 + wordIn * 0.18 + flashWave * 0.06})`}
            opacity={wordOpacity}
          >
            {/* Subtle speech capsule behind HOLA */}
            <rect
              x={-155}
              y={-58}
              width={310}
              height={102}
              rx={22}
              fill="rgba(13, 17, 23, 0.82)"
              stroke={wordColor}
              strokeWidth={isRedWord ? 4 : 2.5}
              strokeOpacity={0.9}
            />
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fill={wordColor}
              fontFamily={DISPLAY_FONT}
              fontWeight={900}
              fontSize={64}
              letterSpacing={10}
            >
              HOLA
            </text>
          </g>
        )}

        {/* Disintegration particles on "los dos desaparecen" */}
        {shatterT > 0.001 &&
          particles.map((p, idx) => {
            const localT = Math.max(0, Math.min(1, (shatterT - p.delay) / (1 - p.delay)));
            if (localT <= 0) return null;
            const px = p.x0 + p.vx * localT;
            const py = p.y0 + p.vy * localT;
            const op = (1 - localT) * 0.95;
            return (
              <circle
                key={idx}
                cx={px}
                cy={py}
                r={p.r * (1 - localT * 0.45)}
                fill={p.isRed ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
                opacity={op}
              />
            );
          })}
      </svg>
    </AbsoluteFill>
  );
};
