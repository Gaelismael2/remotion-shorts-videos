import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { PUEBLO_CONFIG, PUEBLO_CUES, PUEBLO_SCENES } from '../data/puebloTimestamps';
import { PUEBLO_COLORS, clamp01, seeded } from '../pueblo/palette';
import { ViralSubtitles } from '../pueblo3d/ViralSubtitles';

interface PixarPlate {
  id: string;
  src: string;
  start: number;
  end: number;
  scaleFrom: number;
  scaleTo: number;
  xFrom: number;
  xTo: number;
  yFrom: number;
  yTo: number;
}

const PLATES: PixarPlate[] = [
  {
    id: 's1',
    src: 'pixar/s1_hook.jpg',
    start: PUEBLO_SCENES.s1Hook.start,
    end: PUEBLO_SCENES.s1Hook.end,
    scaleFrom: 1.0,
    scaleTo: 1.13,
    xFrom: 0,
    xTo: 0,
    yFrom: 10,
    yTo: -16,
  },
  {
    id: 's2',
    src: 'pixar/s2_notebook.jpg',
    start: PUEBLO_SCENES.s2WorldRule.start,
    end: PUEBLO_SCENES.s2WorldRule.end,
    scaleFrom: 1.04,
    scaleTo: 1.13,
    xFrom: -14,
    xTo: 14,
    yFrom: 16,
    yTo: -18,
  },
  {
    id: 's3a',
    src: 'pixar/s3a_mom.jpg',
    start: PUEBLO_SCENES.s3Escalation.start,
    end: PUEBLO_CUES.s3ShoesCut,
    scaleFrom: 1.02,
    scaleTo: 1.11,
    xFrom: 10,
    xTo: -12,
    yFrom: 0,
    yTo: -10,
  },
  {
    id: 's3b',
    src: 'pixar/s3b_bakery.jpg',
    start: PUEBLO_CUES.s3ShoesCut,
    end: PUEBLO_SCENES.s3Escalation.end,
    scaleFrom: 1.04,
    scaleTo: 1.16,
    xFrom: 0,
    xTo: -12,
    yFrom: 26,
    yTo: -62,
  },
  {
    id: 's4',
    src: 'pixar/s4_silence.jpg',
    start: PUEBLO_SCENES.s4Tension.start,
    end: PUEBLO_SCENES.s4Tension.end,
    scaleFrom: 1.02,
    scaleTo: 1.12,
    xFrom: -12,
    xTo: 12,
    yFrom: 0,
    yTo: -14,
  },
  {
    id: 's5a',
    src: 'pixar/s5a_plaza.jpg',
    start: PUEBLO_SCENES.s5Climax.start,
    end: PUEBLO_CUES.s5LoudspeakerRed - 4,
    scaleFrom: 1.0,
    scaleTo: 1.12,
    xFrom: -14,
    xTo: 16,
    yFrom: 8,
    yTo: -14,
  },
  {
    id: 's5b',
    src: 'pixar/s5b_tear.jpg',
    start: PUEBLO_CUES.s5LoudspeakerRed - 4,
    end: PUEBLO_SCENES.s5Climax.end,
    scaleFrom: 1.03,
    scaleTo: 1.15,
    xFrom: 0,
    xTo: 0,
    yFrom: 18,
    yTo: -22,
  },
  {
    id: 's6',
    src: 'pixar/s6_love.jpg',
    start: PUEBLO_SCENES.s6Twist.start,
    end: 1850,
    scaleFrom: 1.02,
    scaleTo: 1.12,
    xFrom: 0,
    xTo: 0,
    yFrom: 10,
    yTo: -18,
  },
  {
    id: 's7',
    src: 'pixar/s7_finale.jpg',
    start: 1850,
    end: PUEBLO_CONFIG.durationInFrames,
    scaleFrom: 1.1,
    scaleTo: 1.0,
    xFrom: 0,
    xTo: 0,
    yFrom: -28,
    yTo: 24,
  },
];

export const PuebloPalabrasPixarVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Impact camera shakes on key narrative hits
  const shake1 =
    frame >= PUEBLO_CUES.s1Disappear && frame < PUEBLO_CUES.s1Disappear + 16
      ? (1 - (frame - PUEBLO_CUES.s1Disappear) / 16) * 16
      : 0;
  const shake2 =
    frame >= PUEBLO_CUES.s3WordPan && frame < PUEBLO_CUES.s3WordPan + 12
      ? (1 - (frame - PUEBLO_CUES.s3WordPan) / 12) * 11
      : 0;
  const shake3 =
    frame >= PUEBLO_CUES.s5TearNotebook && frame < PUEBLO_CUES.s5TearNotebook + 14
      ? (1 - (frame - PUEBLO_CUES.s5TearNotebook) / 14) * 15
      : 0;
  const shakeMag = shake1 + shake2 + shake3;
  const shakeX = shakeMag * Math.sin(frame * 2.9);
  const shakeY = shakeMag * Math.cos(frame * 3.3);

  // Scene 1 red disappearance particle burst (f=148..192)
  const s1BurstT = clamp01(frame, PUEBLO_CUES.s1Disappear, PUEBLO_SCENES.s1Hook.end, Easing.out(Easing.quad));
  const s1Flash =
    frame >= PUEBLO_CUES.s1Disappear && frame < PUEBLO_CUES.s1Disappear + 12
      ? (1 - (frame - PUEBLO_CUES.s1Disappear) / 12) * 0.48
      : 0;

  const s1Particles = useMemo(
    () =>
      Array.from({ length: 78 }).map((_, i) => ({
        x0: i % 2 === 0 ? 290 + (seeded(i * 3) - 0.5) * 260 : 790 + (seeded(i * 5) - 0.5) * 260,
        y0: 1050 + (seeded(i * 7) - 0.5) * 520,
        vx: (seeded(i * 11) - 0.5) * 520,
        vy: -160 - seeded(i * 13) * 440,
        r: 3 + seeded(i * 17) * 7,
        isRed: i % 3 !== 0,
      })),
    []
  );

  // Scene 2 loudspeaker pulsing waves at (785, 250)
  const inS2 = frame >= PUEBLO_SCENES.s2WorldRule.start && frame < PUEBLO_SCENES.s3Escalation.start;
  const s2SpeakerRed = frame >= PUEBLO_CUES.s2LoudspeakerPeak - 18;

  // Scene 3B rising embers from empty shoes
  const inS3B = frame >= PUEBLO_CUES.s3ShoesCut && frame < PUEBLO_SCENES.s4Tension.start;
  const s3Embers = useMemo(
    () =>
      Array.from({ length: 32 }).map((_, i) => ({
        x0: i % 2 === 0 ? 400 + (seeded(i * 3) - 0.5) * 220 : 730 + (seeded(i * 5) - 0.5) * 160,
        speed: 0.016 + seeded(i * 7) * 0.02,
        offset: seeded(i * 11),
        r: 2.5 + seeded(i * 13) * 5,
      })),
    []
  );

  // Scene 5B pulsing crimson alarm glow at loudspeaker beacon (540, 175)
  const inS5B = frame >= PUEBLO_CUES.s5LoudspeakerRed - 4 && frame < PUEBLO_SCENES.s5Climax.end;
  const s5Pulse = 0.5 + 0.5 * Math.sin(frame * 0.55);

  // Scene 6 -> 7 golden-cyan light merge flash (around f=1830..1870) + 100 glowing rising bokeh particles!
  const mergeFlash =
    frame >= 1825 && frame < 1875
      ? Math.sin(((frame - 1825) / 50) * Math.PI) * 0.58
      : 0;
  const inS67 = frame >= PUEBLO_SCENES.s6Twist.start;
  const stardustIntensity = clamp01(frame, PUEBLO_CUES.s6TeQuiero - 10, PUEBLO_CUES.s6LightsMerge + 20);

  const stardust = useMemo(
    () =>
      Array.from({ length: 96 }).map((_, i) => ({
        x0: 60 + seeded(i * 3 + 1) * 960,
        y0: seeded(i * 5 + 2) * 1920,
        speed: 1.6 + seeded(i * 7 + 3) * 3.4,
        drift: 12 + seeded(i * 11 + 4) * 32,
        r: 2.8 + seeded(i * 13 + 5) * 7.5,
        isCyan: i % 2 === 0,
        phase: seeded(i * 17 + 6) * Math.PI * 2,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0D1117', overflow: 'hidden' }}>
      {/* ===================== ANIMATED PIXAR CINEMA PLATES (KEN BURNS + CROSSFADES) ===================== */}
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        {PLATES.map((plate, idx) => {
          const fadeIn = idx === 0 ? 0 : 12;
          const fadeOut = idx === PLATES.length - 1 ? 0 : 12;
          if (frame < plate.start - fadeIn || frame > plate.end + fadeOut) {
            return null;
          }
          const opacityIn =
            fadeIn === 0
              ? 1
              : interpolate(frame, [plate.start - fadeIn / 2, plate.start + fadeIn / 2], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
          const opacityOut =
            fadeOut === 0
              ? 1
              : interpolate(frame, [plate.end - fadeOut / 2, plate.end + fadeOut / 2], [1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
          const opacity = Math.min(opacityIn, opacityOut);

          const progress = interpolate(frame, [plate.start, plate.end], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.quad),
          });
          const scale = plate.scaleFrom + (plate.scaleTo - plate.scaleFrom) * progress;
          const tx = plate.xFrom + (plate.xTo - plate.xFrom) * progress;
          const ty = plate.yFrom + (plate.yTo - plate.yFrom) * progress;

          // On Scene 1 disappearance (f=148), fade villagers out into red-mist burst
          const s1FadeOut =
            plate.id === 's1'
              ? 1 - clamp01(frame, PUEBLO_CUES.s1Disappear + 4, PUEBLO_SCENES.s1Hook.end - 4) * 0.55
              : 1;

          return (
            <AbsoluteFill key={plate.id} style={{ opacity: opacity * s1FadeOut }}>
              <Img
                src={staticFile(plate.src)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
                  filter:
                    plate.id === 's4'
                      ? 'saturate(0.75) contrast(1.06)'
                      : 'contrast(1.04) saturate(1.08)',
                }}
              />
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>

      {/* ===================== LIVE CINEMATIC SVG PARTICLE & ATMOSPHERE OVERLAYS ===================== */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Scene 1 Disappearance Red Flash & Particle Burst */}
        {s1Flash > 0.01 && (
          <rect width={1080} height={1920} fill={PUEBLO_COLORS.danger} opacity={s1Flash} />
        )}
        {s1BurstT > 0.01 &&
          frame < PUEBLO_SCENES.s1Hook.end + 8 &&
          s1Particles.map((p, idx) => {
            const px = p.x0 + p.vx * s1BurstT;
            const py = p.y0 + p.vy * s1BurstT;
            const op = (1 - s1BurstT) * 0.95;
            return (
              <g key={`s1p-${idx}`} opacity={op}>
                <circle
                  cx={px}
                  cy={py}
                  r={p.r * 2.2}
                  fill={p.isRed ? PUEBLO_COLORS.danger : '#FFFFFF'}
                  opacity={0.28}
                />
                <circle
                  cx={px}
                  cy={py}
                  r={p.r}
                  fill={p.isRed ? PUEBLO_COLORS.danger : '#FFFFFF'}
                />
              </g>
            );
          })}

        {/* Scene 2 Loudspeaker Soundwave Rings */}
        {inS2 &&
          [0, 1, 2].map((idx) => {
            const t = ((frame * 0.032 + idx * 0.33) % 1);
            const r = 70 + t * 340;
            return (
              <circle
                key={`s2w-${idx}`}
                cx={780}
                cy={255}
                r={r}
                fill="none"
                stroke={s2SpeakerRed ? PUEBLO_COLORS.danger : '#FFFFFF'}
                strokeWidth={5}
                opacity={(1 - t) * (s2SpeakerRed ? 0.8 : 0.45)}
              />
            );
          })}

        {/* Scene 3B Rising Red Embers from Empty Bakery Shoes */}
        {inS3B &&
          s3Embers.map((e, idx) => {
            const t = ((frame * e.speed + e.offset) % 1);
            const py = 1520 - t * 650;
            const px = e.x0 + Math.sin(t * Math.PI * 3 + idx) * 24;
            const op = Math.sin(t * Math.PI) * 0.85;
            return (
              <g key={`s3e-${idx}`} opacity={op}>
                <circle cx={px} cy={py} r={e.r * 2.3} fill={PUEBLO_COLORS.danger} opacity={0.25} />
                <circle cx={px} cy={py} r={e.r} fill={idx % 3 === 0 ? '#FFE600' : PUEBLO_COLORS.danger} />
              </g>
            );
          })}

        {/* Scene 5B Blazing Red Loudspeaker Siren Pulse */}
        {inS5B && (
          <g>
            <circle
              cx={540}
              cy={175}
              r={130 + s5Pulse * 140}
              fill={PUEBLO_COLORS.danger}
              opacity={0.14 + s5Pulse * 0.16}
            />
            {[0, 1].map((idx) => {
              const t = ((frame * 0.05 + idx * 0.5) % 1);
              return (
                <circle
                  key={`s5r-${idx}`}
                  cx={540}
                  cy={175}
                  r={65 + t * 340}
                  fill="none"
                  stroke={PUEBLO_COLORS.danger}
                  strokeWidth={6}
                  opacity={(1 - t) * 0.78}
                />
              );
            })}
          </g>
        )}

        {/* Scene 6 & 7: 96 Shimmering Cyan & Golden Bokeh Stardust Particles Rising Skyward */}
        {inS67 &&
          stardustIntensity > 0.01 &&
          stardust.map((p, idx) => {
            const rawY = p.y0 - (frame - PUEBLO_SCENES.s6Twist.start) * p.speed;
            const py = ((rawY % 2040) + 2040) % 2040 - 60;
            const px = p.x0 + Math.sin(frame * 0.04 + p.phase) * p.drift;
            const twinkle = 0.45 + 0.55 * Math.sin(frame * 0.12 + p.phase);
            const color = p.isCyan ? PUEBLO_COLORS.cyan : PUEBLO_COLORS.gold;
            return (
              <g key={`sd-${idx}`} opacity={stardustIntensity * twinkle * 0.9}>
                <circle cx={px} cy={py} r={p.r * 2.6} fill={color} opacity={0.22} />
                <circle cx={px} cy={py} r={p.r} fill={color} />
              </g>
            );
          })}

        {/* Radiant Golden-White Merge Dissolve Flash between Scene 6 -> 7 */}
        {mergeFlash > 0.01 && (
          <rect width={1080} height={1920} fill="#FFF7D6" opacity={mergeFlash} />
        )}
      </svg>

      {/* Soft cinematic top & bottom edge gradient so subtitles & top HUD pop with razor clarity */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(13,17,23,0.48) 0%, rgba(13,17,23,0) 20%, rgba(13,17,23,0) 68%, rgba(13,17,23,0.68) 100%)',
        }}
      />

      {/* Viral TikTok Yellow Word-by-Word Pop Subtitles + Contextual Story Badges */}
      <ViralSubtitles frame={frame} />

      {/* Mastered Voiceover + Procedural Cinema SFX & Emotional Pad */}
      <Audio src={staticFile('voiceover_pixar_mix.mp3')} />
    </AbsoluteFill>
  );
};
