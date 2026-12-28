import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from 'remotion';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { COLORS, SCENES, clampProgress } from '../config/timeline';

const { fontFamily: headingFont } = loadMontserrat('normal', {
  weights: ['700', '800', '900'],
  subsets: ['latin'],
});

const { fontFamily: bodyFont } = loadInter('normal', {
  weights: ['500', '600', '700'],
  subsets: ['latin'],
});

interface HudOverlayProps {
  frame: number;
}

const getSceneOpacity = (frame: number, start: number, end: number, fade = 12): number => {
  if (frame < start || frame >= end) return 0;
  const fadeIn = interpolate(frame, [start, start + fade], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [end - fade, end], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return Math.min(fadeIn, fadeOut);
};

interface SubtitleEntry {
  start: number;
  end: number;
  text: string;
}

const SUBTITLES: SubtitleEntry[] = [
  { start: 5, end: 158, text: 'Jugar bajo la cama tiene un problema: el ruido se escapa a la puerta.' },
  { start: 185, end: 414, text: 'Una trampilla bajo el tapete baja el escritorio al búnker subterráneo.' },
  { start: 425, end: 630, text: 'Encerrado, el calor rebota en el techo y sube de 38 °C a 68 °C.' },
  { start: 695, end: 928, text: 'Dos tubos verticales: aire frío entra a la izquierda, calor sale a la derecha.' },
  { start: 965, end: 1218, text: 'La losa de concreto bloquea el Wi-Fi y deja el ping en 999 ms.' },
  { start: 1235, end: 1430, text: 'Bajamos cable Ethernet por el tubo izquierdo… y el ping baja a 12 ms.' },
  { start: 1475, end: 1644, text: 'Búnker listo, con botón rojo secreto bajo el tapete.' },
];

export const HudOverlay: React.FC<HudOverlayProps> = ({ frame }) => {
  const { fps } = useVideoConfig();

  // ---- Scene 1 Label ----
  const s1Opacity = getSceneOpacity(frame, SCENES.s1Noise.start, SCENES.s1Noise.end);
  const s1Scale = spring({ frame: frame - SCENES.s1Noise.start, fps, config: { damping: 16 } });

  // ---- Scene 2 Label ----
  const s2Opacity = getSceneOpacity(frame, SCENES.s2Descent.start, SCENES.s2Descent.end);
  const s2Scale = spring({ frame: frame - SCENES.s2Descent.start, fps, config: { damping: 16 } });

  // ---- Scene 3 Thermal Counter: TEMP: 38°C -> 68°C ----
  const s3Opacity = getSceneOpacity(frame, SCENES.s3Heat.start, SCENES.s3Heat.end);
  const s3Scale = spring({ frame: frame - SCENES.s3Heat.start, fps, config: { damping: 15 } });
  const heatPct = clampProgress(frame, SCENES.s3Heat.start + 18, SCENES.s3Heat.end - 35, Easing.inOut(Easing.quad));
  const currentTemp = Math.round(38 + heatPct * 30);

  // ---- Scene 4 Ventilation Label ----
  const s4Opacity = getSceneOpacity(frame, SCENES.s4Ventilation.start, SCENES.s4Ventilation.end);
  const s4Scale = spring({ frame: frame - SCENES.s4Ventilation.start, fps, config: { damping: 16 } });

  // ---- Scene 5 & 6 Ping Overlay: PING: 999 ms (red) -> PING: 12 ms (cyan) ----
  const pingVisible = frame >= SCENES.s5WifiBlocked.start && frame < SCENES.s7Outro.start;
  const pingOpacity = getSceneOpacity(frame, SCENES.s5WifiBlocked.start, SCENES.s7Outro.start);
  const pingSwitchFrame = 1365; // moment Ethernet plugs into bunker PC
  const isLowPing = frame >= pingSwitchFrame;
  const pingPop = isLowPing
    ? spring({ frame: frame - pingSwitchFrame, fps, config: { damping: 12, stiffness: 180 } })
    : spring({ frame: frame - SCENES.s5WifiBlocked.start, fps, config: { damping: 15 } });
  const pingValue = isLowPing
    ? Math.round(interpolate(frame, [pingSwitchFrame, pingSwitchFrame + 16], [999, 12], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      }))
    : 999;

  // ---- Scene 7 Final CTA ----
  const s7Opacity = getSceneOpacity(frame, SCENES.s7Outro.start + 8, SCENES.s7Outro.end, 16);
  const s7Scale = spring({ frame: frame - (SCENES.s7Outro.start + 8), fps, config: { damping: 14 } });
  const redDotPulse = 0.55 + 0.45 * Math.sin(frame * 0.35);

  // ---- Active Bottom Subtitle ----
  const activeSubtitle = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  const subtitleOpacity = activeSubtitle
    ? getSceneOpacity(frame, activeSubtitle.start, activeSubtitle.end, 8)
    : 0;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        fontFamily: headingFont,
      }}
    >
      {/* Subtle top & bottom dark vignettes for legibility over the 3D scene */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(13,17,23,0.72) 0%, rgba(13,17,23,0) 20%, rgba(13,17,23,0) 76%, rgba(13,17,23,0.82) 100%)',
        }}
      />

      {/* ===================== TOP SAFE ZONE: LABELS & TELEMETRY ===================== */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Scene 1: EL PROBLEMA: EL RUIDO */}
        {s1Opacity > 0.01 && (
          <div
            style={{
              opacity: s1Opacity,
              transform: `scale(${0.88 + s1Scale * 0.12})`,
              background: 'rgba(13, 17, 23, 0.86)',
              border: `2.5px solid ${COLORS.problem}`,
              borderRadius: 18,
              padding: '20px 38px',
              boxShadow: '0 0 36px rgba(255, 77, 77, 0.32)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: COLORS.problem,
                boxShadow: `0 0 18px ${COLORS.problem}`,
              }}
            />
            <span
              style={{
                color: COLORS.white,
                fontSize: 44,
                fontWeight: 900,
                letterSpacing: '0.04em',
              }}
            >
              EL PROBLEMA:{' '}
              <span style={{ color: COLORS.problem }}>EL RUIDO</span>
            </span>
          </div>
        )}

        {/* Scene 2: BÚNKER SUBTERRÁNEO */}
        {s2Opacity > 0.01 && (
          <div
            style={{
              opacity: s2Opacity,
              transform: `scale(${0.88 + s2Scale * 0.12})`,
              background: 'rgba(13, 17, 23, 0.86)',
              border: `2.5px solid ${COLORS.solution}`,
              borderRadius: 18,
              padding: '20px 38px',
              boxShadow: '0 0 34px rgba(0, 229, 255, 0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                backgroundColor: COLORS.solution,
                boxShadow: `0 0 14px ${COLORS.solution}`,
              }}
            />
            <span
              style={{
                color: COLORS.white,
                fontSize: 44,
                fontWeight: 900,
                letterSpacing: '0.04em',
              }}
            >
              BÚNKER <span style={{ color: COLORS.solution }}>SUBTERRÁNEO</span>
            </span>
          </div>
        )}

        {/* Scene 3: TEMP: 38°C -> 68°C */}
        {s3Opacity > 0.01 && (
          <div
            style={{
              opacity: s3Opacity,
              transform: `scale(${0.88 + s3Scale * 0.12})`,
              background: 'rgba(13, 17, 23, 0.9)',
              border: `2.5px solid ${COLORS.problem}`,
              borderRadius: 22,
              padding: '22px 42px',
              boxShadow: `0 0 ${24 + heatPct * 34}px rgba(255, 77, 77, ${0.28 + heatPct * 0.35})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              minWidth: 640,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 20,
              }}
            >
              <span
                style={{
                  color: COLORS.mutedText,
                  fontSize: 34,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                }}
              >
                TEMP: 38°C → 68°C
              </span>
              <span
                style={{
                  color: COLORS.problem,
                  fontSize: 58,
                  fontWeight: 900,
                  fontVariantNumeric: 'tabular-nums',
                  textShadow: '0 0 22px rgba(255, 77, 77, 0.65)',
                }}
              >
                {currentTemp}°C
              </span>
            </div>

            {/* Animated Thermal Gauge Bar */}
            <div
              style={{
                width: '100%',
                height: 14,
                borderRadius: 999,
                backgroundColor: '#1E293B',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${28 + heatPct * 72}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, #FB923C 0%, ${COLORS.problem} 100%)`,
                  boxShadow: `0 0 16px ${COLORS.problem}`,
                }}
              />
            </div>
          </div>
        )}

        {/* Scene 4: SOLUCIÓN: VENTILACIÓN */}
        {s4Opacity > 0.01 && (
          <div
            style={{
              opacity: s4Opacity,
              transform: `scale(${0.88 + s4Scale * 0.12})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                background: 'rgba(13, 17, 23, 0.88)',
                border: `2.5px solid ${COLORS.solution}`,
                borderRadius: 18,
                padding: '20px 38px',
                boxShadow: '0 0 36px rgba(0, 229, 255, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <span
                style={{
                  color: COLORS.white,
                  fontSize: 44,
                  fontWeight: 900,
                  letterSpacing: '0.04em',
                }}
              >
                SOLUCIÓN:{' '}
                <span style={{ color: COLORS.solution }}>VENTILACIÓN</span>
              </span>
            </div>

            {/* Dual airflow indicator pills */}
            <div style={{ display: 'flex', gap: 18 }}>
              <div
                style={{
                  background: 'rgba(0, 229, 255, 0.14)',
                  border: `1.5px solid ${COLORS.solution}`,
                  borderRadius: 999,
                  padding: '8px 22px',
                  color: COLORS.solution,
                  fontFamily: bodyFont,
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                ↓ AIRE FRÍO
              </div>
              <div
                style={{
                  background: 'rgba(255, 77, 77, 0.14)',
                  border: `1.5px solid ${COLORS.problem}`,
                  borderRadius: 999,
                  padding: '8px 22px',
                  color: COLORS.problem,
                  fontFamily: bodyFont,
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                ↑ AIRE CALIENTE
              </div>
            </div>
          </div>
        )}

        {/* Scene 5 & 6: PING: 999 ms (red) -> PING: 12 ms (cyan) */}
        {pingVisible && pingOpacity > 0.01 && (
          <div
            style={{
              opacity: pingOpacity,
              transform: `scale(${0.86 + pingPop * 0.14})`,
              background: 'rgba(13, 17, 23, 0.9)',
              border: `2.5px solid ${isLowPing ? COLORS.solution : COLORS.problem}`,
              borderRadius: 20,
              padding: '22px 44px',
              boxShadow: isLowPing
                ? '0 0 42px rgba(0, 229, 255, 0.38)'
                : '0 0 38px rgba(255, 77, 77, 0.38)',
              display: 'flex',
              alignItems: 'center',
              gap: 24,
            }}
          >
            {/* Signal bars icon */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 6,
                height: 38,
              }}
            >
              {[12, 20, 29, 38].map((h, i) => {
                const active = isLowPing ? true : i === 0;
                return (
                  <div
                    key={i}
                    style={{
                      width: 9,
                      height: h,
                      borderRadius: 3,
                      backgroundColor: active
                        ? isLowPing
                          ? COLORS.solution
                          : COLORS.problem
                        : '#334155',
                    }}
                  />
                );
              })}
            </div>

            <span
              style={{
                color: isLowPing ? COLORS.solution : COLORS.problem,
                fontSize: 54,
                fontWeight: 900,
                letterSpacing: '0.04em',
                fontVariantNumeric: 'tabular-nums',
                textShadow: isLowPing
                  ? '0 0 22px rgba(0, 229, 255, 0.55)'
                  : '0 0 22px rgba(255, 77, 77, 0.55)',
              }}
            >
              PING: {pingValue} ms
            </span>
          </div>
        )}

        {/* Scene 7: Final CTA "¿Qué le agregarías tú?" */}
        {s7Opacity > 0.01 && (
          <div
            style={{
              opacity: s7Opacity,
              transform: `scale(${0.86 + s7Scale * 0.14})`,
              background: 'rgba(13, 17, 23, 0.9)',
              border: `2.5px solid ${COLORS.structLight}`,
              borderRadius: 22,
              padding: '26px 46px',
              boxShadow: '0 12px 44px rgba(0, 0, 0, 0.55)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: COLORS.problem,
                  opacity: redDotPulse,
                  boxShadow: `0 0 20px ${COLORS.problem}`,
                }}
              />
              <span
                style={{
                  color: COLORS.white,
                  fontSize: 54,
                  fontWeight: 900,
                  letterSpacing: '0.01em',
                }}
              >
                ¿Qué le agregarías tú?
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ===================== BOTTOM SAFE ZONE: SUBTITLES ===================== */}
      {activeSubtitle && subtitleOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: 245,
            left: 80,
            right: 80,
            display: 'flex',
            justifyContent: 'center',
            opacity: subtitleOpacity,
          }}
        >
          <div
            style={{
              background: 'rgba(13, 17, 23, 0.84)',
              border: '1.5px solid rgba(226, 232, 240, 0.16)',
              borderRadius: 16,
              padding: '18px 30px',
              maxWidth: 880,
              textAlign: 'center',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
            }}
          >
            <span
              style={{
                fontFamily: bodyFont,
                color: COLORS.white,
                fontSize: 36,
                fontWeight: 700,
                lineHeight: 1.32,
              }}
            >
              {activeSubtitle.text}
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
