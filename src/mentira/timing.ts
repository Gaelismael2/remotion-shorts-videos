import tl from './timeline.json';

export interface Word { t: string; s: number; e: number }
export interface SceneT { id: number; from: number; dur: number; segs: Word[][] }
export const FPS = tl.fps;
export const TOTAL = tl.total;
export const SCENES = tl.scenes as SceneT[];

const clean = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

/** Frame local (dentro de la escena) en que empieza la palabra. */
export const at = (scene: number, word: string, nth = 0): number => {
  const hits = SCENES[scene - 1].segs.flat().filter((w) => clean(w.t) === clean(word));
  if (!hits[nth]) throw new Error(`Palabra no encontrada en escena ${scene}: ${word}`);
  return Math.round(hits[nth].s * FPS);
};

/** Volumen de la voz 0..1 en un frame global: mueve las bocas. */
export const amp = (globalFrame: number): number => {
  const a = (i: number) => tl.amp[Math.max(0, Math.min(tl.amp.length - 1, Math.round(i)))];
  return a(globalFrame) * 0.6 + a(globalFrame + 1) * 0.4;
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
/** 0→1 suavizado entre los frames a y b */
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export type V3 = [number, number, number];
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const noise = (f: number, seed = 0) =>
  Math.sin(f * 0.043 + seed * 1.7) * 0.5 + Math.sin(f * 0.091 + seed * 3.1) * 0.3 + Math.sin(f * 0.17 + seed * 5.3) * 0.2;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
