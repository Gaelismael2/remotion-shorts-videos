import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FPS, SCENES, Word } from './timing';

/** Agrupa las palabras en bloques cortos de lectura */
const groupsOf = (scene: number): Word[][] => SCENES[scene - 1].segs.flatMap((seg) => {
  const out: Word[][] = []; let cur: Word[] = [];
  for (const w of seg) {
    const len = [...cur, w].map((x) => x.t).join(' ').length;
    if (cur.length && (len > 19 || cur.length >= 4)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[,:]$/.test(w.t) && cur.length > 1) { out.push(cur); cur = []; }
  }
  if (cur.length) { const last = out[out.length - 1]; if (cur.length === 1 && last && cur[0].t.length < 5) last.push(cur[0]); else out.push(cur); }
  return out;
});
const cache: Record<number, Word[][]> = {};

export const Subs: React.FC<{ scene: number; f: number }> = ({ scene, f }) => {
  const gs = (cache[scene] ??= groupsOf(scene)); const t = f / FPS + 0.02;
  const i = gs.findIndex((g, n) => t >= g[0].s && t < Math.min(gs[n + 1]?.[0].s ?? 1e9, g[g.length - 1].e + 0.35));
  if (i < 0) return null;
  const g = gs[i], age = (t - g[0].s) * FPS, pop = age < 5 ? 0.9 + 0.1 * Math.sin((Math.min(age, 5) / 5) * Math.PI * 0.5) : 1;
  return (
    <AbsoluteFill style={{ alignItems: 'center', top: 1370, height: 260, justifyContent: 'center' }}>
      <div style={{ transform: `scale(${pop})`, width: 940, textAlign: 'center', fontFamily: 'MontserratX', fontWeight: 900, fontSize: 76, lineHeight: 1.12, letterSpacing: -1 }}>
        {g.map((w, k) => {
          const on = t >= w.s && (k === g.length - 1 || t < g[k + 1].s);
          return <span key={k} style={{ color: on ? '#ffd43b' : '#fff', WebkitTextStroke: '14px #0a0a0d', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.6)' }}>{w.t}{k < g.length - 1 ? ' ' : ''}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};
export const Vignette: React.FC<{ a?: number; c?: string; r?: number }> = ({ a = 0.55, c = '0,0,0', r = 45 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 72% at 50% 46%, rgba(${c},0) ${r}%, rgba(${c},${a}) 100%)` }} />;
export const Flash: React.FC<{ f: number; at: number; c?: string; len?: number; a?: number }> = ({ f, at, c = '#fff', len = 8, a = 0.8 }) => (f >= at && f < at + len ? <AbsoluteFill style={{ backgroundColor: c, opacity: a * (1 - (f - at) / len) }} /> : null);
