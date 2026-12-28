import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { PUEBLO_CONFIG, PUEBLO_CUES, PUEBLO_SCENES } from '../../data/puebloTimestamps';
import { DISPLAY_FONT, PUEBLO_COLORS, clamp01, seeded } from '../palette';

interface Stardust {
  angle: number;
  spreadX: number;
  spreadY: number;
  riseSpeed: number;
  driftAmp: number;
  r: number;
  isCyan: boolean;
  delay: number;
}

export const Scene6TwistAndEnding: React.FC<{ frame: number }> = ({ frame }) => {
  const s6Start = PUEBLO_SCENES.s6Twist.start;
  const s7Start = PUEBLO_SCENES.s7Ending.start;
  const totalEnd = PUEBLO_CONFIG.durationInFrames;

  if (frame < s6Start - 16) return null;

  // Smooth emotional background transition to warm cyan + golden twilight
  const warmBg = clamp01(frame, s6Start - 10, s6Start + 50, Easing.inOut(Easing.cubic));

  // Two luminous points of light glide together and merge at s6LightsMerge (f=1758)
  const orbEnter = clamp01(frame, s6Start, s6Start + 35, Easing.out(Easing.cubic));
  const mergeT = clamp01(frame, s6Start + 50, PUEBLO_CUES.s6LightsMerge + 28, Easing.inOut(Easing.cubic));
  const dissolveT = clamp01(frame, PUEBLO_CUES.s6LightsMerge + 10, PUEBLO_CUES.s6LightsMerge + 85, Easing.out(Easing.cubic));

  const leftOrbX = interpolate(mergeT, [0, 1], [235, 540]);
  const rightOrbX = interpolate(mergeT, [0, 1], [845, 540]);
  const orbY = 930 + Math.sin(frame * 0.05) * 10;
  const orbOpacity = orbEnter * (1 - clamp01(frame, PUEBLO_CUES.s6LightsMerge + 16, PUEBLO_CUES.s6LightsMerge + 55));

  // Nova bloom when both lights meet
  const novaFlash =
    frame >= PUEBLO_CUES.s6LightsMerge && frame < PUEBLO_CUES.s6LightsMerge + 55
      ? Math.sin(((frame - PUEBLO_CUES.s6LightsMerge) / 55) * Math.PI)
      : 0;

  // "TE QUIERO" blooms right on cue (f=1620), holds warmly, and fades gently before Scene 7
  const teQuieroIn = clamp01(frame, PUEBLO_CUES.s6TeQuiero - 8, PUEBLO_CUES.s6TeQuiero + 24, Easing.out(Easing.cubic));
  const teQuieroOut = 1 - clamp01(frame, s7Start - 28, s7Start + 8);
  const teQuieroOpacity = teQuieroIn * teQuieroOut;

  // Scene 7 Final Question: "¿Tú qué palabra dirías?"
  const finalIn = clamp01(frame, PUEBLO_CUES.s7Question - 10, PUEBLO_CUES.s7Question + 22, Easing.out(Easing.cubic));
  const finalHoldFade = 1 - clamp01(frame, totalEnd - 10, totalEnd);
  const finalOpacity = finalIn * finalHoldFade;

  // 115 glowing cyan & gold particles dissolving from the merged lights and rising gracefully through Scene 7
  const particles = useMemo<Stardust[]>(() => {
    return Array.from({ length: 115 }).map((_, i) => ({
      angle: seeded(i * 3 + 1) * Math.PI * 2,
      spreadX: 40 + seeded(i * 5 + 2) * 440,
      spreadY: 20 + seeded(i * 7 + 3) * 280,
      riseSpeed: 2.2 + seeded(i * 11 + 4) * 3.8,
      driftAmp: 12 + seeded(i * 13 + 5) * 34,
      r: 2.5 + seeded(i * 17 + 6) * 6.5,
      isCyan: i % 2 === 0,
      delay: seeded(i * 19 + 7) * 28,
    }));
  }, []);

  const framesSinceDissolve = Math.max(0, frame - (PUEBLO_CUES.s6LightsMerge + 8));

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          {/* Warm emotional cyan/gold gradient background overlay */}
          <radialGradient id="s6CyanAurora" cx="28%" cy="46%" r="58%">
            <stop offset="0%" stopColor={PUEBLO_COLORS.cyan} stopOpacity={0.22 * warmBg} />
            <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="s6GoldAurora" cx="72%" cy="54%" r="58%">
            <stop offset="0%" stopColor={PUEBLO_COLORS.gold} stopOpacity={0.24 * warmBg} />
            <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="cyanOrbGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="35%" stopColor={PUEBLO_COLORS.cyan} stopOpacity={0.95} />
            <stop offset="100%" stopColor={PUEBLO_COLORS.cyan} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="goldOrbGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="35%" stopColor={PUEBLO_COLORS.gold} stopOpacity={0.95} />
            <stop offset="100%" stopColor={PUEBLO_COLORS.gold} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="teQuieroGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={PUEBLO_COLORS.cyan} />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={PUEBLO_COLORS.gold} />
          </linearGradient>
        </defs>

        {/* Smooth atmospheric warm cyan + gold glow */}
        <rect width={1080} height={1920} fill="url(#s6CyanAurora)" />
        <rect width={1080} height={1920} fill="url(#s6GoldAurora)" />

        {/* Subtle luminous connecting filament between both orbs as they approach */}
        {orbOpacity > 0.02 && (
          <line
            x1={leftOrbX}
            y1={orbY}
            x2={rightOrbX}
            y2={orbY}
            stroke="url(#teQuieroGrad)"
            strokeWidth={3}
            opacity={orbOpacity * 0.45}
          />
        )}

        {/* Two radiant points of light (Cyan & Warm Gold) approaching and merging */}
        {orbOpacity > 0.01 && (
          <g opacity={orbOpacity}>
            {/* Left Cyan Light */}
            <circle cx={leftOrbX} cy={orbY} r={115} fill="url(#cyanOrbGrad)" opacity={0.55} />
            <circle cx={leftOrbX} cy={orbY} r={42} fill="url(#cyanOrbGrad)" />
            <circle cx={leftOrbX} cy={orbY} r={14} fill="#FFFFFF" />

            {/* Right Golden Light */}
            <circle cx={rightOrbX} cy={orbY} r={115} fill="url(#goldOrbGrad)" opacity={0.55} />
            <circle cx={rightOrbX} cy={orbY} r={42} fill="url(#goldOrbGrad)" />
            <circle cx={rightOrbX} cy={orbY} r={14} fill="#FFFFFF" />
          </g>
        )}

        {/* Radiant merge bloom when both lights unite */}
        {novaFlash > 0.01 && (
          <g opacity={novaFlash}>
            <circle cx={540} cy={orbY} r={90 + novaFlash * 250} fill="url(#goldOrbGrad)" opacity={0.55} />
            <circle cx={540} cy={orbY} r={60 + novaFlash * 170} fill="url(#cyanOrbGrad)" opacity={0.65} />
          </g>
        )}

        {/* "TE QUIERO" floating majestically between the two lights */}
        {teQuieroOpacity > 0.01 && (
          <g
            transform={`translate(540, ${750 - teQuieroIn * 16}) scale(${0.9 + teQuieroIn * 0.1})`}
            opacity={teQuieroOpacity}
          >
            <text
              x={0}
              y={0}
              textAnchor="middle"
              fill="url(#teQuieroGrad)"
              fontFamily={DISPLAY_FONT}
              fontWeight={900}
              fontSize={106}
              letterSpacing={12}
            >
              TE QUIERO
            </text>
            <line
              x1={-220 * teQuieroIn}
              y1={36}
              x2={220 * teQuieroIn}
              y2={36}
              stroke="url(#teQuieroGrad)"
              strokeWidth={3}
              opacity={0.75}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* 115 Rising Luminous Cyan & Golden Particles (dissolve from lights & float through Scene 7) */}
        {dissolveT > 0.005 &&
          particles.map((p, idx) => {
            const age = Math.max(0, framesSinceDissolve - p.delay);
            if (age <= 0) return null;
            const burst = Math.min(1, age / 42);
            const easedBurst = 1 - Math.pow(1 - burst, 3);
            const basePx = 540 + Math.cos(p.angle) * p.spreadX * easedBurst;
            const basePy = orbY + Math.sin(p.angle) * p.spreadY * easedBurst;
            const rawY = basePy - age * p.riseSpeed;
            // Wrap gently to bottom once floated above screen so Scene 7 stays lush and alive
            const wrappedY = ((rawY + 120) % 2140 + 2140) % 2140 - 120;
            const px = basePx + Math.sin(age * 0.05 + idx) * p.driftAmp;
            const twinkle = 0.55 + 0.45 * Math.sin(age * 0.12 + idx * 1.7);
            const fadeInP = Math.min(1, age / 14);
            const color = p.isCyan ? PUEBLO_COLORS.cyan : PUEBLO_COLORS.gold;
            return (
              <g key={idx} opacity={fadeInP * twinkle * 0.92}>
                <circle cx={px} cy={wrappedY} r={p.r * 2.4} fill={color} opacity={0.22} />
                <circle cx={px} cy={wrappedY} r={p.r} fill={color} />
              </g>
            );
          })}

        {/* ===================== SCENE 7 — CLEAN FINALE QUESTION ===================== */}
        {finalOpacity > 0.01 && (
          <g
            transform={`translate(540, ${920 - (1 - finalIn) * 26}) scale(${0.92 + finalIn * 0.08})`}
            opacity={finalOpacity}
          >
            <text
              x={0}
              y={-34}
              textAnchor="middle"
              fill={PUEBLO_COLORS.bone}
              fontFamily={DISPLAY_FONT}
              fontWeight={900}
              fontSize={72}
              letterSpacing={2}
            >
              ¿Tú qué palabra
            </text>
            <text
              x={0}
              y={64}
              textAnchor="middle"
              fill="url(#teQuieroGrad)"
              fontFamily={DISPLAY_FONT}
              fontWeight={900}
              fontSize={82}
              letterSpacing={3}
            >
              dirías?
            </text>
            <line
              x1={-150 * finalIn}
              y1={116}
              x2={150 * finalIn}
              y2={116}
              stroke="url(#teQuieroGrad)"
              strokeWidth={3.5}
              strokeLinecap="round"
              opacity={0.85}
            />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
