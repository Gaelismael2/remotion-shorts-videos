import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../../data/puebloTimestamps';
import { BODY_FONT, DISPLAY_FONT, PUEBLO_COLORS, clamp01, sceneEnvelope } from '../palette';

interface NotebookWord {
  label: string;
  cueFrame: number;
  y: number;
}

const NOTEBOOK_WORDS: NotebookWord[] = [
  { label: 'HOLA', cueFrame: PUEBLO_CUES.s2CrossHola, y: 1020 },
  { label: 'GRACIAS', cueFrame: PUEBLO_CUES.s2CrossGracias, y: 1150 },
  { label: 'NOMBRE', cueFrame: PUEBLO_CUES.s2CrossNombre, y: 1280 },
];

export const Scene2WorldRule: React.FC<{ frame: number }> = ({ frame }) => {
  const { start, end } = PUEBLO_SCENES.s2WorldRule;
  const env = sceneEnvelope(frame, start, end, 14, 14);
  if (env <= 0.001) return null;

  const enter = clamp01(frame, start, start + 26, Easing.out(Easing.cubic));
  const speakerUrgency = clamp01(frame, PUEBLO_CUES.s2LoudspeakerPeak - 18, PUEBLO_CUES.s2LoudspeakerPeak + 20);
  const speakerPulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="s2SpeakerAura" cx="50%" cy="24%" r="36%">
            <stop
              offset="0%"
              stopColor={PUEBLO_COLORS.danger}
              stopOpacity={0.08 + speakerUrgency * 0.22 + speakerPulse * 0.06}
            />
            <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width={1080} height={1920} fill="url(#s2SpeakerAura)" />

        {/* ===================== CENTRAL LOUDSPEAKER (TOP SAFE ZONE >= 120px) ===================== */}
        <g transform={`translate(540, ${390 - (1 - enter) * 35})`}>
          {/* Vertical town pole */}
          <rect x={-10} y={-230} width={20} height={240} rx={6} fill="#334155" />

          {/* Concentric broadcast waves radiating downward toward notebook */}
          {[0, 1, 2, 3].map((idx) => {
            const t = ((frame * 0.025 + idx * 0.25) % 1);
            const r = 70 + t * 290;
            const op = (1 - t) * (0.35 + speakerUrgency * 0.5);
            return (
              <path
                key={idx}
                d={`M ${-r * 0.72} ${r * 0.68} A ${r} ${r} 0 0 0 ${r * 0.72} ${r * 0.68}`}
                fill="none"
                stroke={speakerUrgency > 0.3 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={op}
              />
            );
          })}

          {/* Minimalist dual-horn town loudspeaker */}
          <rect x={-42} y={-26} width={84} height={54} rx={12} fill="#1E293B" stroke={PUEBLO_COLORS.bone} strokeWidth={2.5} />
          {/* Left horn */}
          <path
            d="M -42 -14 L -138 -48 L -138 56 L -42 18 Z"
            fill="#1E293B"
            stroke={PUEBLO_COLORS.bone}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Right horn */}
          <path
            d="M 42 -14 L 138 -48 L 138 56 L 42 18 Z"
            fill="#1E293B"
            stroke={PUEBLO_COLORS.bone}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* Active red status LED */}
          <circle
            cx={0}
            cy={2}
            r={11}
            fill={PUEBLO_COLORS.danger}
            opacity={0.55 + speakerPulse * 0.45}
          />
        </g>

        {/* ===================== OPEN HANGING NOTEBOOK ===================== */}
        <g transform={`translate(0, ${(1 - enter) * 50})`}>
          {/* Neck lanyard cord */}
          <path
            d="M 445 770 Q 540 655 635 770"
            fill="none"
            stroke={PUEBLO_COLORS.muted}
            strokeWidth={4}
            strokeDasharray="8 6"
            opacity={0.65}
          />

          {/* Notebook outer hard cover */}
          <rect
            x={140}
            y={770}
            width={800}
            height={650}
            rx={26}
            fill={PUEBLO_COLORS.surface}
            stroke={PUEBLO_COLORS.bone}
            strokeOpacity={0.35}
            strokeWidth={3}
          />

          {/* Left & right open pages */}
          <rect x={165} y={795} width={368} height={600} rx={12} fill="#161D29" />
          <rect x={547} y={795} width={368} height={600} rx={12} fill="#161D29" />
          {/* Center spine crease */}
          <line x1={540} y1={788} x2={540} y2={1402} stroke="#0D1117" strokeWidth={8} />

          {/* Header tag inside notebook */}
          <text
            x={540}
            y={868}
            textAnchor="middle"
            fill={PUEBLO_COLORS.muted}
            fontFamily={BODY_FONT}
            fontWeight={700}
            fontSize={24}
            letterSpacing={6}
          >
            PALABRAS USADAS HOY
          </text>
          <line x1={210} y1={898} x2={870} y2={898} stroke={PUEBLO_COLORS.bone} strokeOpacity={0.18} strokeWidth={2} />

          {/* Subtle notebook horizontal ruled lines */}
          {[1045, 1175, 1305].map((ly, i) => (
            <line
              key={i}
              x1={210}
              y1={ly}
              x2={870}
              y2={ly}
              stroke={PUEBLO_COLORS.bone}
              strokeOpacity={0.1}
              strokeWidth={1.5}
            />
          ))}

          {/* Animated words crossed out in crimson red on exact spoken cues */}
          {NOTEBOOK_WORDS.map((item) => {
            const appear = clamp01(frame, item.cueFrame - 24, item.cueFrame - 6);
            const strike = clamp01(frame, item.cueFrame, item.cueFrame + 18, Easing.out(Easing.cubic));
            const lineLen = 540;
            return (
              <g key={item.label} opacity={appear}>
                <text
                  x={540}
                  y={item.y}
                  textAnchor="middle"
                  fill={strike > 0.3 ? '#94A3B8' : PUEBLO_COLORS.bone}
                  fontFamily={DISPLAY_FONT}
                  fontWeight={900}
                  fontSize={64}
                  letterSpacing={8}
                >
                  {item.label}
                </text>

                {/* Animated red strike-through slash */}
                {strike > 0.01 && (
                  <>
                    <line
                      x1={270}
                      y1={item.y - 20}
                      x2={270 + lineLen * strike}
                      y2={item.y - 24}
                      stroke={PUEBLO_COLORS.danger}
                      strokeWidth={9}
                      strokeLinecap="round"
                    />
                    {/* Small red X badge on right margin */}
                    <g transform={`translate(845, ${item.y - 22}) scale(${strike})`}>
                      <line x1={-12} y1={-12} x2={12} y2={12} stroke={PUEBLO_COLORS.danger} strokeWidth={5} strokeLinecap="round" />
                      <line x1={12} y1={-12} x2={-12} y2={12} stroke={PUEBLO_COLORS.danger} strokeWidth={5} strokeLinecap="round" />
                    </g>
                  </>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
