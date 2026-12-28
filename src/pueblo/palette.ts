import { Easing, interpolate } from 'remotion';
import { loadFont as loadMontserrat } from '@remotion/google-fonts/Montserrat';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

export const { fontFamily: DISPLAY_FONT } = loadMontserrat('normal', {
  weights: ['600', '700', '800', '900'],
  subsets: ['latin'],
});

export const { fontFamily: BODY_FONT } = loadInter('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

export const PUEBLO_COLORS = {
  bgDark: '#0D1117',
  bgMid: '#161B22',
  surface: '#1C2331',
  border: 'rgba(226, 232, 240, 0.14)',
  bone: '#E2E8F0',
  muted: '#94A3B8',
  danger: '#FF4D4D',
  cyan: '#00E5FF',
  gold: '#FBBF24',
} as const;

export const clamp01 = (
  frame: number,
  start: number,
  end: number,
  easing?: (t: number) => number
): number => {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easing ?? Easing.inOut(Easing.cubic),
  });
};

export const sceneEnvelope = (
  frame: number,
  start: number,
  end: number,
  fadeIn = 12,
  fadeOut = 12
): number => {
  if (frame < start || frame > end) return 0;
  const i =
    fadeIn <= 0
      ? 1
      : interpolate(frame, [start, start + fadeIn], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const o =
    fadeOut <= 0
      ? 1
      : interpolate(frame, [end - fadeOut, end], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  return Math.min(i, o);
};

// Deterministic pseudo-random generator for stable Remotion frame-by-frame particles
export const seeded = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
