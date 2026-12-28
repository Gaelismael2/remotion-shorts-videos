import { Easing, interpolate } from 'remotion';

export const VIDEO_CONFIG = {
  id: 'UndergroundBunkerShort',
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 1650,
} as const;

export const COLORS = {
  bg: '#0D1117',
  structLight: '#E2E8F0',
  structMid: '#334155',
  structDark: '#1E293B',
  soilDeep: '#131C2B',
  soilMid: '#1B273A',
  problem: '#FF4D4D',
  solution: '#00E5FF',
  white: '#F8FAFC',
  mutedText: '#94A3B8',
} as const;

export const SCENES = {
  s1Noise: { start: 0, end: 180 },
  s2Descent: { start: 180, end: 420 },
  s3Heat: { start: 420, end: 690 },
  s4Ventilation: { start: 690, end: 960 },
  s5WifiBlocked: { start: 960, end: 1230 },
  s6Ethernet: { start: 1230, end: 1470 },
  s7Outro: { start: 1470, end: 1650 },
} as const;

export const clampProgress = (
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

export const smoothRange = (
  frame: number,
  inRange: [number, number],
  outRange: [number, number],
  easing?: (t: number) => number
): number => {
  return interpolate(frame, inRange, outRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easing ?? Easing.inOut(Easing.cubic),
  });
};
