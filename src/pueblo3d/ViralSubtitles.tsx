import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES, PUEBLO_SUBTITLES } from '../data/puebloTimestamps';
import { DISPLAY_FONT, PUEBLO_COLORS, clamp01, sceneEnvelope } from '../pueblo/palette';

const DANGER_WORDS = new Set([
  'DESAPARECEN.',
  'HOLA,',
  'GRACIAS,',
  'NOMBRE.',
  'PAN',
  'ZAPATOS.',
  'DUELE.',
  'ROMPÍ',
  'LIBRETA.',
  'ALTAVOZ',
]);

const WARM_WORDS = new Set([
  'TE',
  'QUIERO.',
  'SONRIÓ',
  'LÁGRIMAS…',
  'CREPÚSCULO',
  'BRUMA',
]);

// Crisp thick black TikTok outline (matches @elollie09 reference style!)
const VIRAL_OUTLINE =
  '-4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 6px 0 #000, 0 10px 24px rgba(0,0,0,0.65)';

export const ViralSubtitles: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  // Flatten all 187 exact WordBoundary timestamps into punchy 1-2 word viral TikTok groups
  const viralPairs = useMemo(() => {
    const allWords = PUEBLO_SUBTITLES.flatMap((c) => c.words);
    const pairs: Array<{ text: string; startMs: number; endMs: number; highlight: 'yellow' | 'red' | 'cyan' }> = [];

    let i = 0;
    while (i < allWords.length) {
      const w1 = allWords[i];
      const upper1 = w1.text.toUpperCase();
      const shortConnectors = new Set(['EN', 'SI', 'LA', 'EL', 'A', 'DE', 'Y', 'NI', 'SU', 'MI', 'UN', 'ME', 'LE', 'LO', 'QUE', 'LOS', 'LAS', 'POR', 'CON', 'TE']);

      let combined = upper1;
      let endMs = w1.endMs;
      let step = 1;

      if (
        i + 1 < allWords.length &&
        shortConnectors.has(upper1.replace(/[.,…¿?¡!:]/g, '')) &&
        allWords[i + 1].startMs - w1.endMs < 220
      ) {
        const w2 = allWords[i + 1];
        combined = `${upper1} ${w2.text.toUpperCase()}`;
        endMs = w2.endMs;
        step = 2;
      }

      const tokens = combined.split(' ');
      let highlight: 'yellow' | 'red' | 'cyan' = 'yellow';
      if (tokens.some((t) => DANGER_WORDS.has(t))) {
        highlight = 'red';
      } else if (tokens.some((t) => WARM_WORDS.has(t))) {
        highlight = 'cyan';
      }

      pairs.push({
        text: combined,
        startMs: w1.startMs,
        endMs: endMs + 95,
        highlight,
      });
      i += step;
    }
    return pairs;
  }, []);

  const activeWord =
    frame < PUEBLO_SCENES.s7Ending.start
      ? viralPairs.find((p) => currentMs >= p.startMs - 20 && currentMs <= p.endMs)
      : undefined;

  const wordStartFrame = activeWord ? Math.round((activeWord.startMs / 1000) * fps) : 0;
  const wordPop = activeWord
    ? spring({ frame: Math.max(0, frame - wordStartFrame), fps, config: { damping: 12, stiffness: 260 } })
    : 0;

  // ===================== CONTEXTUAL TOP STORY OVERLAYS (TOP SAFE ZONE >= 135px) =====================
  // Scene 1: Floating "HOLA" speech bubble flashing red
  const s1HolaIn = clamp01(frame, PUEBLO_CUES.s1WordHola - 8, PUEBLO_CUES.s1WordHola + 10, Easing.out(Easing.back(1.3)));
  const s1HolaOut = 1 - clamp01(frame, PUEBLO_CUES.s1Disappear, PUEBLO_CUES.s1Disappear + 10);
  const s1HolaAlpha = frame < PUEBLO_SCENES.s1Hook.end ? s1HolaIn * s1HolaOut : 0;
  const s1IsRed = frame >= 112;

  // Scene 2: Crossed-out notebook words badge (HOLA, GRACIAS, NOMBRE)
  const s2Alpha = sceneEnvelope(frame, PUEBLO_SCENES.s2WorldRule.start + 6, 366, 10, 10);
  const s2StrikeHola = clamp01(frame, PUEBLO_CUES.s2CrossHola, PUEBLO_CUES.s2CrossHola + 14);
  const s2StrikeGracias = clamp01(frame, PUEBLO_CUES.s2CrossGracias, PUEBLO_CUES.s2CrossGracias + 14);
  const s2StrikeNombre = clamp01(frame, PUEBLO_CUES.s2CrossNombre, PUEBLO_CUES.s2CrossNombre + 14);

  // Scene 3A: Dictionary substitutions (NOCHE -> CREPUSCULO, FRIO -> BRUMA)
  const s3DictAlpha = sceneEnvelope(frame, PUEBLO_CUES.s3Crepusculo - 18, PUEBLO_CUES.s3ShoesCut - 6, 12, 10);
  const s3ShowBruma = frame >= PUEBLO_CUES.s3Bruma - 6;

  // Scene 3B: Red "PAN" alert tag above bakery stall
  const s3PanAlpha =
    frame >= PUEBLO_CUES.s3WordPan - 8 && frame < PUEBLO_SCENES.s3Escalation.end
      ? clamp01(frame, PUEBLO_CUES.s3WordPan - 8, PUEBLO_CUES.s3WordPan + 8) *
        (1 - clamp01(frame, PUEBLO_SCENES.s3Escalation.end - 12, PUEBLO_SCENES.s3Escalation.end))
      : 0;

  // Scene 4: "90 DÍAS EN SILENCIO" + draining "PALABRAS RESTANTES" bar
  const s4Alpha = sceneEnvelope(frame, PUEBLO_SCENES.s4Tension.start, PUEBLO_SCENES.s4Tension.end, 12, 12);
  const s4Days = Math.round(clamp01(frame, PUEBLO_SCENES.s4Tension.start + 8, PUEBLO_CUES.s4Counter90 + 24) * 90);
  const s4Drain = clamp01(frame, PUEBLO_CUES.s4BarDrainStart - 10, PUEBLO_CUES.s4SilenceHurts - 16);
  const s4BarPct = interpolate(s4Drain, [0, 1], [48, 4]);
  const s4WordsLeft = Math.round(interpolate(s4Drain, [0, 1], [190, 6]));

  // Scene 6: Glowing "TE QUIERO"
  const s6LoveAlpha =
    frame >= PUEBLO_CUES.s6TeQuiero - 8 && frame < PUEBLO_SCENES.s7Ending.start
      ? clamp01(frame, PUEBLO_CUES.s6TeQuiero - 8, PUEBLO_CUES.s6TeQuiero + 18) *
        (1 - clamp01(frame, PUEBLO_SCENES.s7Ending.start - 20, PUEBLO_SCENES.s7Ending.start))
      : 0;

  // Scene 7: Final Question "¿Tú qué palabra dirías?"
  const s7Alpha = clamp01(frame, PUEBLO_CUES.s7Question - 8, PUEBLO_CUES.s7Question + 20);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily: DISPLAY_FONT }}>
      {/* ===================== TOP SAFE ZONE (top: 145px >= 120px) ===================== */}
      <div
        style={{
          position: 'absolute',
          top: 145,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Scene 1: Floating "HOLA" */}
        {s1HolaAlpha > 0.01 && (
          <div
            style={{
              opacity: s1HolaAlpha,
              transform: `scale(${0.8 + s1HolaIn * 0.2})`,
              background: s1IsRed ? 'rgba(255, 77, 77, 0.92)' : 'rgba(255, 255, 255, 0.96)',
              border: '5px solid #0F172A',
              borderRadius: 28,
              padding: '18px 48px',
              boxShadow: s1IsRed
                ? '0 0 44px rgba(255, 77, 77, 0.75)'
                : '0 14px 30px rgba(0, 0, 0, 0.35)',
            }}
          >
            <span
              style={{
                fontSize: 66,
                fontWeight: 900,
                color: s1IsRed ? '#FFFFFF' : '#0F172A',
                letterSpacing: '0.06em',
              }}
            >
              “HOLA”
            </span>
          </div>
        )}

        {/* Scene 2: Crossed-out Notebook Card */}
        {s2Alpha > 0.01 && (
          <div
            style={{
              opacity: s2Alpha,
              background: 'rgba(13, 17, 23, 0.88)',
              border: '3px solid rgba(255,255,255,0.22)',
              borderRadius: 22,
              padding: '20px 36px',
              display: 'flex',
              gap: 28,
              boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
            }}
          >
            {[
              { word: 'HOLA', s: s2StrikeHola },
              { word: 'GRACIAS', s: s2StrikeGracias },
              { word: 'NOMBRE', s: s2StrikeNombre },
            ].map((item) => (
              <div key={item.word} style={{ position: 'relative', padding: '4px 6px' }}>
                <span
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: item.s > 0.3 ? '#94A3B8' : '#FFFFFF',
                  }}
                >
                  {item.word}
                </span>
                {item.s > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: -4,
                      top: '50%',
                      width: `${item.s * 108}%`,
                      height: 6,
                      borderRadius: 4,
                      backgroundColor: PUEBLO_COLORS.danger,
                      transform: 'translateY(-50%) rotate(-3deg)',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Scene 3A: Dictionary substitution badge */}
        {s3DictAlpha > 0.01 && (
          <div
            style={{
              opacity: s3DictAlpha,
              background: 'rgba(13, 17, 23, 0.9)',
              border: `3px solid ${PUEBLO_COLORS.cyan}`,
              borderRadius: 22,
              padding: '20px 38px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ fontSize: 38, fontWeight: 900, color: PUEBLO_COLORS.danger, textDecoration: 'line-through' }}>
                {s3ShowBruma ? 'FRÍO' : 'NOCHE'}
              </span>
              <span style={{ fontSize: 38, fontWeight: 900, color: '#FFFFFF' }}>→</span>
              <span style={{ fontSize: 44, fontWeight: 900, color: PUEBLO_COLORS.cyan }}>
                {s3ShowBruma ? 'BRUMA' : 'CREPÚSCULO'}
              </span>
            </div>
          </div>
        )}

        {/* Scene 3B: Red Alert "PAN" */}
        {s3PanAlpha > 0.01 && (
          <div
            style={{
              opacity: s3PanAlpha,
              background: 'rgba(255, 77, 77, 0.94)',
              border: '5px solid #0F172A',
              borderRadius: 24,
              padding: '16px 52px',
              boxShadow: '0 0 42px rgba(255, 77, 77, 0.7)',
            }}
          >
            <span style={{ fontSize: 64, fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.08em' }}>
              ⚠ PAN
            </span>
          </div>
        )}

        {/* Scene 4: 90 DÍAS EN SILENCIO + PALABRAS RESTANTES bar */}
        {s4Alpha > 0.01 && (
          <div
            style={{
              opacity: s4Alpha,
              background: 'rgba(13, 17, 23, 0.9)',
              border: `3px solid ${s4Drain > 0.35 ? PUEBLO_COLORS.danger : 'rgba(255,255,255,0.22)'}`,
              borderRadius: 24,
              padding: '22px 38px',
              width: 780,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              boxShadow: '0 14px 36px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 36, fontWeight: 900, color: '#FFFFFF' }}>
                {s4Days} DÍAS EN SILENCIO
              </span>
              <span style={{ fontSize: 32, fontWeight: 900, color: PUEBLO_COLORS.danger }}>
                {String(s4WordsLeft).padStart(2, '0')} PALABRAS
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: '#94A3B8', letterSpacing: '0.08em' }}>
                PALABRAS RESTANTES
              </span>
              <div
                style={{
                  width: '100%',
                  height: 22,
                  borderRadius: 999,
                  backgroundColor: '#1E293B',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${s4BarPct}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: PUEBLO_COLORS.danger,
                    boxShadow: `0 0 18px ${PUEBLO_COLORS.danger}`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Scene 6: Radiant "TE QUIERO" */}
        {s6LoveAlpha > 0.01 && (
          <div
            style={{
              opacity: s6LoveAlpha,
              transform: `scale(${0.86 + s6LoveAlpha * 0.14})`,
              marginTop: 70,
            }}
          >
            <span
              style={{
                fontSize: 88,
                fontWeight: 900,
                letterSpacing: '0.06em',
                background: 'linear-gradient(90deg, #00E5FF 0%, #FFFFFF 50%, #FBBF24 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 6px 24px rgba(251, 191, 36, 0.55))',
              }}
            >
              TE QUIERO
            </span>
          </div>
        )}
      </div>

      {/* ===================== SCENE 7 CENTERPIECE FINALE QUESTION ===================== */}
      {s7Alpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s7Alpha,
            transform: `scale(${0.9 + s7Alpha * 0.1})`,
            padding: '0 72px',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontSize: 78,
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1.15,
              textShadow: VIRAL_OUTLINE,
            }}
          >
            ¿Tú qué palabra
          </span>
          <span
            style={{
              fontSize: 88,
              fontWeight: 900,
              color: '#FFE600',
              lineHeight: 1.15,
              textShadow: VIRAL_OUTLINE,
            }}
          >
            dirías?
          </span>
        </div>
      )}

      {/* ===================== VIRAL TIKTOK WORD-BY-WORD SUBTITLES (BOTTOM SAFE ZONE: 295px) ===================== */}
      {activeWord && (
        <div
          style={{
            position: 'absolute',
            bottom: 295,
            left: 56,
            right: 56,
            display: 'flex',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontSize: 76,
              fontWeight: 900,
              letterSpacing: '0.02em',
              lineHeight: 1.08,
              color:
                activeWord.highlight === 'red'
                  ? '#FF4D4D'
                  : activeWord.highlight === 'cyan'
                    ? '#00E5FF'
                    : '#FFE600',
              textShadow: VIRAL_OUTLINE,
              transform: `scale(${0.78 + wordPop * 0.22})`,
              display: 'inline-block',
            }}
          >
            {activeWord.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
