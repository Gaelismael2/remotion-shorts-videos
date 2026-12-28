import React, { useMemo } from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../../data/puebloTimestamps';
import { BODY_FONT, DISPLAY_FONT, PUEBLO_COLORS, clamp01, sceneEnvelope, seeded } from '../palette';

const ShoePair: React.FC<{
  x: number;
  y: number;
  scale: number;
  label: string;
  opacity: number;
}> = ({ x, y, scale, label, opacity }) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
      {/* Ground shadow */}
      <ellipse cx={0} cy={52} rx={125} ry={22} fill="rgba(0,0,0,0.55)" />
      {/* Left shoe (minimalist crisp vector) */}
      <g transform="translate(-56, 0) rotate(-6)">
        <path
          d="M -42 -12 C -42 -36, -10 -42, 4 -24 C 14 -12, 46 -8, 56 12 C 62 24, 54 36, 36 36 L -38 36 C -48 36, -48 16, -42 -12 Z"
          fill={PUEBLO_COLORS.bone}
        />
        <rect x={-46} y={32} width={104} height={9} rx={4} fill="#64748B" />
        {/* Hollow dark ankle opening emphasizing emptiness */}
        <ellipse cx={-16} cy={-24} rx={18} ry={8} fill={PUEBLO_COLORS.bgDark} />
      </g>
      {/* Right shoe */}
      <g transform="translate(56, 6) rotate(8)">
        <path
          d="M -42 -12 C -42 -36, -10 -42, 4 -24 C 14 -12, 46 -8, 56 12 C 62 24, 54 36, 36 36 L -38 36 C -48 36, -48 16, -42 -12 Z"
          fill={PUEBLO_COLORS.bone}
        />
        <rect x={-46} y={32} width={104} height={9} rx={4} fill="#64748B" />
        <ellipse cx={-16} cy={-24} rx={18} ry={8} fill={PUEBLO_COLORS.bgDark} />
      </g>
      <text
        x={0}
        y={104}
        textAnchor="middle"
        fill={PUEBLO_COLORS.muted}
        fontFamily={BODY_FONT}
        fontWeight={600}
        fontSize={22 / scale}
        letterSpacing={4}
      >
        {label}
      </text>
    </g>
  );
};

export const Scene3Escalation: React.FC<{ frame: number }> = ({ frame }) => {
  const { start, end } = PUEBLO_SCENES.s3Escalation;
  const env = sceneEnvelope(frame, start, end, 14, 14);
  if (env <= 0.001) return null;

  const cutFrame = PUEBLO_CUES.s3ShoesCut; // f=765 ("Ayer, el panadero...")
  const dictOpacity = 1 - clamp01(frame, cutFrame - 12, cutFrame + 10);
  const shoesOpacity = clamp01(frame, cutFrame - 4, cutFrame + 16);

  // Dictionary row animations
  const dictEnter = clamp01(frame, start, start + 26, Easing.out(Easing.cubic));
  const strikeNoche = clamp01(frame, PUEBLO_CUES.s3Crepusculo - 12, PUEBLO_CUES.s3Crepusculo + 16, Easing.out(Easing.cubic));
  const showCrepusculo = clamp01(frame, PUEBLO_CUES.s3Crepusculo, PUEBLO_CUES.s3Crepusculo + 20, Easing.out(Easing.back(1.2)));

  const strikeFrio = clamp01(frame, PUEBLO_CUES.s3Bruma - 10, PUEBLO_CUES.s3Bruma + 16, Easing.out(Easing.cubic));
  const showBruma = clamp01(frame, PUEBLO_CUES.s3Bruma, PUEBLO_CUES.s3Bruma + 20, Easing.out(Easing.back(1.2)));

  // Phase B: "PAN" red alert & two pairs of empty shoes
  const panPop = clamp01(frame, PUEBLO_CUES.s3WordPan - 8, PUEBLO_CUES.s3WordPan + 12, Easing.out(Easing.back(1.4)));
  const embersActive = clamp01(frame, PUEBLO_CUES.s3WordPan + 6, PUEBLO_CUES.s3EmptyShoes + 20);

  const embers = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        baseX: i % 2 === 0 ? 310 + (seeded(i * 3) - 0.5) * 140 : 760 + (seeded(i * 5) - 0.5) * 110,
        speed: 0.018 + seeded(i * 7) * 0.022,
        offset: seeded(i * 11),
        r: 2.5 + seeded(i * 13) * 4.5,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {/* ===================== SUB-PHASE 3A: DICCIONARIO DE CÓDIGOS ===================== */}
        {dictOpacity > 0.01 && (
          <g opacity={dictOpacity} transform={`translate(0, ${(1 - dictEnter) * 40})`}>
            {/* Dictionary card */}
            <rect
              x={104}
              y={390}
              width={872}
              height={960}
              rx={30}
              fill={PUEBLO_COLORS.surface}
              stroke={PUEBLO_COLORS.bone}
              strokeOpacity={0.22}
              strokeWidth={2.5}
            />
            {/* Top label bar */}
            <text
              x={540}
              y={476}
              textAnchor="middle"
              fill={PUEBLO_COLORS.muted}
              fontFamily={BODY_FONT}
              fontWeight={700}
              fontSize={26}
              letterSpacing={7}
            >
              DICCIONARIO DE SUPERVIVENCIA
            </text>
            <line x1={164} y1={515} x2={916} y2={515} stroke={PUEBLO_COLORS.bone} strokeOpacity={0.16} strokeWidth={2} />

            {/* Row 1: NOCHE (tachada) -> CREPÚSCULO */}
            <g transform="translate(0, 665)">
              <text
                x={540}
                y={0}
                textAnchor="middle"
                fill={strikeNoche > 0.3 ? '#64748B' : PUEBLO_COLORS.bone}
                fontFamily={DISPLAY_FONT}
                fontWeight={900}
                fontSize={72}
                letterSpacing={10}
              >
                NOCHE
              </text>
              {strikeNoche > 0.01 && (
                <line
                  x1={325}
                  y1={-22}
                  x2={325 + 430 * strikeNoche}
                  y2={-26}
                  stroke={PUEBLO_COLORS.danger}
                  strokeWidth={10}
                  strokeLinecap="round"
                />
              )}
              {/* Arrow + replacement word CREPÚSCULO */}
              <g opacity={showCrepusculo} transform={`translate(540, ${92 - (1 - showCrepusculo) * 20})`}>
                <path
                  d="M 0 -54 L 0 -22 M -14 -34 L 0 -20 L 14 -34"
                  fill="none"
                  stroke={PUEBLO_COLORS.cyan}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x={-295}
                  y={-6}
                  width={590}
                  height={94}
                  rx={18}
                  fill="rgba(0, 229, 255, 0.1)"
                  stroke={PUEBLO_COLORS.cyan}
                  strokeWidth={2.5}
                />
                <text
                  x={0}
                  y={58}
                  textAnchor="middle"
                  fill={PUEBLO_COLORS.bone}
                  fontFamily={DISPLAY_FONT}
                  fontWeight={900}
                  fontSize={56}
                  letterSpacing={7}
                >
                  CREPÚSCULO
                </text>
              </g>
            </g>

            {/* Divider */}
            <line x1={200} y1={930} x2={880} y2={930} stroke={PUEBLO_COLORS.bone} strokeOpacity={0.12} strokeWidth={2} />

            {/* Row 2: FRÍO (tachada) -> BRUMA */}
            <g transform="translate(0, 1065)">
              <text
                x={540}
                y={0}
                textAnchor="middle"
                fill={strikeFrio > 0.3 ? '#64748B' : PUEBLO_COLORS.bone}
                fontFamily={DISPLAY_FONT}
                fontWeight={900}
                fontSize={72}
                letterSpacing={10}
              >
                FRÍO
              </text>
              {strikeFrio > 0.01 && (
                <line
                  x1={380}
                  y1={-22}
                  x2={380 + 320 * strikeFrio}
                  y2={-26}
                  stroke={PUEBLO_COLORS.danger}
                  strokeWidth={10}
                  strokeLinecap="round"
                />
              )}
              <g opacity={showBruma} transform={`translate(540, ${92 - (1 - showBruma) * 20})`}>
                <path
                  d="M 0 -54 L 0 -22 M -14 -34 L 0 -20 L 14 -34"
                  fill="none"
                  stroke={PUEBLO_COLORS.cyan}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x={-215}
                  y={-6}
                  width={430}
                  height={94}
                  rx={18}
                  fill="rgba(0, 229, 255, 0.1)"
                  stroke={PUEBLO_COLORS.cyan}
                  strokeWidth={2.5}
                />
                <text
                  x={0}
                  y={58}
                  textAnchor="middle"
                  fill={PUEBLO_COLORS.bone}
                  fontFamily={DISPLAY_FONT}
                  fontWeight={900}
                  fontSize={58}
                  letterSpacing={8}
                >
                  BRUMA
                </text>
              </g>
            </g>
          </g>
        )}

        {/* ===================== SUB-PHASE 3B: ETIQUETA ROJA "PAN" + DOS PARES DE ZAPATOS VACÍOS ===================== */}
        {shoesOpacity > 0.01 && (
          <g opacity={shoesOpacity}>
            <defs>
              <radialGradient id="s3PanGlow" cx="50%" cy="35%" r="48%">
                <stop offset="0%" stopColor={PUEBLO_COLORS.danger} stopOpacity={0.28 * panPop} />
                <stop offset="100%" stopColor={PUEBLO_COLORS.bgDark} stopOpacity={0} />
              </radialGradient>
              <linearGradient id="s3SpotCone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={PUEBLO_COLORS.danger} stopOpacity={0.16 * panPop} />
                <stop offset="100%" stopColor={PUEBLO_COLORS.bone} stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <rect width={1080} height={1920} fill="url(#s3PanGlow)" />

            {/* Overhead tragic spotlight cone */}
            <polygon points="390,560 690,560 950,1260 130,1260" fill="url(#s3SpotCone)" />

            {/* Red Alert Label "PAN" */}
            <g transform={`translate(540, 520) scale(${0.75 + panPop * 0.25})`} opacity={Math.max(0.2, panPop)}>
              {/* Shockwave rings on PAN */}
              {[0, 1].map((idx) => {
                const t = ((Math.max(0, frame - PUEBLO_CUES.s3WordPan) * 0.04 + idx * 0.5) % 1);
                return (
                  <rect
                    key={idx}
                    x={-165 - t * 140}
                    y={-68 - t * 80}
                    width={330 + t * 280}
                    height={136 + t * 160}
                    rx={26 + t * 20}
                    fill="none"
                    stroke={PUEBLO_COLORS.danger}
                    strokeWidth={3}
                    opacity={(1 - t) * panPop * 0.65}
                  />
                );
              })}
              <rect
                x={-165}
                y={-68}
                width={330}
                height={136}
                rx={24}
                fill="rgba(255, 77, 77, 0.16)"
                stroke={PUEBLO_COLORS.danger}
                strokeWidth={4}
              />
              <text
                x={0}
                y={26}
                textAnchor="middle"
                fill={PUEBLO_COLORS.danger}
                fontFamily={DISPLAY_FONT}
                fontWeight={900}
                fontSize={86}
                letterSpacing={14}
              >
                PAN
              </text>
            </g>

            {/* Minimalist horizon line */}
            <line
              x1={110}
              y1={1235}
              x2={970}
              y2={1235}
              stroke={PUEBLO_COLORS.bone}
              strokeOpacity={0.16}
              strokeWidth={2}
            />

            {/* Two pairs of empty shoes: adult baker (left) + small child (right) */}
            <ShoePair x={315} y={1160} scale={1.18} label="PANADERO" opacity={1} />
            <ShoePair x={755} y={1185} scale={0.78} label="NIÑO" opacity={1} />

            {/* Rising faint disappearance embers above the empty shoes */}
            {embersActive > 0.01 &&
              embers.map((e, i) => {
                const t = ((frame * e.speed + e.offset) % 1);
                const py = 1140 - t * 470;
                const px = e.baseX + Math.sin(t * Math.PI * 3 + i) * 18;
                const op = Math.sin(t * Math.PI) * embersActive * 0.72;
                return (
                  <circle
                    key={i}
                    cx={px}
                    cy={py}
                    r={e.r}
                    fill={i % 3 === 0 ? PUEBLO_COLORS.danger : PUEBLO_COLORS.bone}
                    opacity={op}
                  />
                );
              })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
