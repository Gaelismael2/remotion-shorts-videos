import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../../data/puebloTimestamps';
import { BODY_FONT, DISPLAY_FONT, PUEBLO_COLORS, clamp01, sceneEnvelope } from '../palette';

export const Scene4Tension: React.FC<{ frame: number }> = ({ frame }) => {
  const { start, end } = PUEBLO_SCENES.s4Tension;
  const env = sceneEnvelope(frame, start, end, 14, 14);
  if (env <= 0.001) return null;

  const enter = clamp01(frame, start, start + 24, Easing.out(Easing.cubic));

  // Counter climbs briskly 0 -> 90 right on "Yo llevo tres meses..."
  const countT = clamp01(frame, start + 8, PUEBLO_CUES.s4Counter90 + 26, Easing.out(Easing.cubic));
  const daysSilent = Math.round(countT * 90);

  // "PALABRAS RESTANTES" drains rapidly from 48% down to 3.5%
  const drainT = clamp01(
    frame,
    PUEBLO_CUES.s4BarDrainStart - 12,
    PUEBLO_CUES.s4SilenceHurts - 16,
    Easing.inOut(Easing.cubic)
  );
  const barPct = interpolate(drainT, [0, 1], [0.48, 0.035]);
  const wordsLeft = Math.round(interpolate(drainT, [0, 1], [214, 6]));
  const criticalFlash =
    drainT > 0.55 ? 0.5 + 0.5 * Math.sin((frame - PUEBLO_CUES.s4BarDrainStart) * 0.45) : 0;

  // Flatline quiet mood on "El silencio duele."
  const silenceMoment = clamp01(frame, PUEBLO_CUES.s4SilenceHurts - 8, PUEBLO_CUES.s4SilenceHurts + 20);
  const waveAmp = interpolate(silenceMoment, [0, 1], [16, 1.5]);

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="s4RedTension" cx="50%" cy="52%" r="48%">
            <stop
              offset="0%"
              stopColor={PUEBLO_COLORS.danger}
              stopOpacity={0.08 + drainT * 0.22 + criticalFlash * 0.08}
            />
            <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width={1080} height={1920} fill="url(#s4RedTension)" />

        {/* ===================== CARD 1: 90 DÍAS EN SILENCIO ===================== */}
        <g transform={`translate(0, ${(1 - enter) * 35})`}>
          <rect
            x={110}
            y={420}
            width={860}
            height={380}
            rx={28}
            fill={PUEBLO_COLORS.surface}
            stroke={PUEBLO_COLORS.bone}
            strokeOpacity={0.2}
            strokeWidth={2.5}
          />
          <text
            x={540}
            y={502}
            textAnchor="middle"
            fill={PUEBLO_COLORS.muted}
            fontFamily={BODY_FONT}
            fontWeight={700}
            fontSize={26}
            letterSpacing={8}
          >
            REGISTRO PERSONAL
          </text>

          <text
            x={540}
            y={648}
            textAnchor="middle"
            fill={PUEBLO_COLORS.bone}
            fontFamily={DISPLAY_FONT}
            fontWeight={900}
            fontSize={134}
            letterSpacing={4}
          >
            {daysSilent}
          </text>

          <text
            x={540}
            y={732}
            textAnchor="middle"
            fill={PUEBLO_COLORS.bone}
            fontFamily={DISPLAY_FONT}
            fontWeight={800}
            fontSize={42}
            letterSpacing={9}
          >
            DÍAS EN SILENCIO
          </text>
        </g>

        {/* ===================== CARD 2: PALABRAS RESTANTES BAR ===================== */}
        <g transform={`translate(0, ${(1 - enter) * 55})`}>
          <rect
            x={110}
            y={860}
            width={860}
            height={350}
            rx={28}
            fill={PUEBLO_COLORS.surface}
            stroke={drainT > 0.45 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
            strokeOpacity={drainT > 0.45 ? 0.55 + criticalFlash * 0.4 : 0.2}
            strokeWidth={drainT > 0.45 ? 3.5 : 2.5}
          />

          <text
            x={162}
            y={942}
            fill={PUEBLO_COLORS.muted}
            fontFamily={BODY_FONT}
            fontWeight={800}
            fontSize={28}
            letterSpacing={5}
          >
            PALABRAS RESTANTES
          </text>

          {/* Numeric remaining readout */}
          <text
            x={918}
            y={946}
            textAnchor="end"
            fill={drainT > 0.35 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
            fontFamily={DISPLAY_FONT}
            fontWeight={900}
            fontSize={44}
          >
            {String(wordsLeft).padStart(2, '0')}
          </text>

          {/* Track */}
          <rect x={162} y={992} width={756} height={54} rx={27} fill="#0D1117" stroke="rgba(226,232,240,0.12)" strokeWidth={2} />

          {/* Draining fill bar */}
          <rect
            x={168}
            y={998}
            width={Math.max(24, 744 * barPct)}
            height={42}
            rx={21}
            fill={drainT > 0.3 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
          />

          {/* Critical warning badge */}
          <g opacity={clamp01(frame, PUEBLO_CUES.s4BarDrainStart + 35, PUEBLO_CUES.s4BarDrainStart + 65)}>
            <circle
              cx={176}
              cy={1126}
              r={9}
              fill={PUEBLO_COLORS.danger}
              opacity={0.5 + criticalFlash * 0.5}
            />
            <text
              x={202}
              y={1136}
              fill={PUEBLO_COLORS.danger}
              fontFamily={DISPLAY_FONT}
              fontWeight={800}
              fontSize={28}
              letterSpacing={5}
            >
              DICCIONARIO CASI AGOTADO
            </text>
          </g>
        </g>

        {/* Minimalist muted waveform that flattens on "El silencio duele." */}
        <path
          d={Array.from({ length: 44 })
            .map((_, i) => {
              const x = 160 + i * 17.5;
              const envWave = Math.sin((i / 43) * Math.PI);
              const y = 1320 + Math.sin(i * 0.8 + frame * 0.14) * waveAmp * envWave;
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(' ')}
          fill="none"
          stroke={silenceMoment > 0.3 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.muted}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.7}
        />
      </svg>
    </AbsoluteFill>
  );
};
