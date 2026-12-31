import React, { useMemo } from 'react';
import * as THREE from 'three';
import { cloth, eye, gown, knit } from './textures';
import { clamp01, mix, noise, rnd, V3 } from './timing';

/* ------------ geometria compartida ------------ */
const HX = 0.232, HY = 0.27, HZ = 0.232;
const taper = (uy: number) => (uy < 0 ? 1 - 0.2 * Math.pow(-uy, 1.8) + 0.05 * Math.sin(clamp01(-uy * 1.6) * Math.PI) : 1 - 0.03 * uy);
const headGeo = (() => {
  const g = new THREE.SphereGeometry(1, 44, 36); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = taper(y);
    p.setXYZ(i, x * HX * t, y * HY, z * HZ * t);
  }
  g.computeVertexNormals(); return g;
})();
/** z de la superficie de la cara en (x,y) */
const faceZ = (x: number, y: number) => {
  const uy = y / HY, t = taper(uy), ux = x / (HX * t);
  return HZ * t * Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy));
};
const hairShell = (front: number, side: number, back: number, puff: number, groove: number, top = 2) => {
  const src = new THREE.SphereGeometry(1, 96, 64).toNonIndexed(); const p = src.attributes.position; const out: number[] = [];
  const line = (x: number, y: number, z: number) => { const l = Math.hypot(x, z) || 1; const c = z / l; return c > 0 ? mix(side, front, Math.pow(c, 0.7)) : mix(side, back, Math.pow(-c, 0.8)); };
  const put = (x: number, y: number, z: number) => {
    const a = Math.atan2(x, z), edge = clamp01((y - line(x, y, z)) * 5);
    const r = 1.012 + (puff + groove * Math.sin(a * 17 + y * 5) + groove * 0.7 * Math.sin(a * 9 - y * 8)) * Math.sqrt(edge);
    const t = taper(y); out.push(x * HX * t * r, y * HY * r, z * HZ * t * r);
  };
  for (let i = 0; i < p.count; i += 3) {
    let ok = false, cut = false;
    for (let k = 0; k < 3; k++) {
      const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k);
      if (y >= line(x, 0, z)) ok = true;
      if (y > top && z > -0.98) cut = true; // calva
      if (top < 1 && z > 0.35 * Math.hypot(x, z)) cut = true;
    }
    // los vertices que caen fuera se ajustan al borde: linea de pelo limpia
    if (ok && !cut) for (let k = 0; k < 3; k++) {
      const x = p.getX(i + k), z = p.getZ(i + k), l = Math.hypot(x, z) || 1, y = Math.max(p.getY(i + k), Math.min(0.97, line(x, 0, z))), q = Math.sqrt(1 - Math.min(1, y * y)) / l;
      put(x * q, y, z * q);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  // normales suaves: fusionar por posicion
  const pos = g.attributes.position, m = new Map<string, THREE.Vector3>(); const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const key = (i: number) => `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    for (let k = 0; k < 3; k++) { const q = key(i + k); m.set(q, (m.get(q) ?? new THREE.Vector3()).add(n)); }
  }
  const nn: number[] = []; for (let i = 0; i < pos.count; i++) { const n = m.get(key(i))!.clone().normalize(); nn.push(n.x, n.y, n.z); }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); return g;
};
const HAIR = {
  hijo: hairShell(0.6, 0.3, -0.28, 0.13, 0.022),
  mama: hairShell(0.56, 0.05, -0.75, 0.11, 0.016),
  enfermera: hairShell(0.55, 0.12, -0.55, 0.08, 0.012),
  doctor: hairShell(0.05, 0.05, -0.5, 0.12, 0.014, 0.5),
  amigo: hairShell(0.6, 0.2, -0.4, 0.1, 0.02),
};
const sph = new THREE.SphereGeometry(1, 24, 18);
const lidGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
const lashGeo = new THREE.TorusGeometry(1, 0.045, 6, 24, Math.PI);
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 32);
const torsoGeo = lathe([[0.001, -0.06], [0.13, -0.055], [0.168, -0.01], [0.172, 0.08], [0.165, 0.2], [0.178, 0.3], [0.17, 0.37], [0.12, 0.42], [0.07, 0.445], [0.001, 0.45]]);
const skirtGeo = lathe([[0.168, 0.06], [0.185, -0.08], [0.215, -0.34], [0.205, -0.345], [0.15, 0]]);

/** parche curvo pegado a la piel, detras de la oreja derecha */
export const TAT = { a: Math.atan2(-0.186, -0.13), y: -0.064 };
const patchGeo = (flip: boolean) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], N = 12;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const a = TAT.a + (i / N - 0.5) * 0.42, y = TAT.y + (j / N - 0.5) * 0.06, uy = y / HY, r = Math.sqrt(1 - uy * uy) * HX * taper(uy) * 1.012;
    pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(flip ? 1 - i / N : i / N, j / N);
    if (i < N && j < N) { const k = j * (N + 1) + i; idx.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const patch = patchGeo(false), patchM = patchGeo(true);
/** posicion en el mundo del tatuaje para apuntarle la camara (personaje espejado, hip por defecto) */
export const tattooWorld = (pos: V3, lean: V3, head: V3): V3 => {
  const r = HX * 0.98; const q = new THREE.Vector3(Math.sin(TAT.a) * r, TAT.y, Math.cos(TAT.a) * r).add(new THREE.Vector3(0, 0.225, 0.015));
  q.applyEuler(new THREE.Euler(...head)).add(new THREE.Vector3(0, 0.49, 0.005)).applyEuler(new THREE.Euler(...lean)).add(new THREE.Vector3(0, 0.74, 0));
  return [pos[0] - q.x, pos[1] + q.y, pos[2] + q.z];
};

/* ------------ util ------------ */
const Y = new THREE.Vector3(0, 1, 0);
const v = (a: V3) => new THREE.Vector3(...a);
const Bone: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r1: number; r2: number; children: React.ReactNode }> = ({ a, b, r1, r2, children }) => {
  const d = b.clone().sub(a), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
  const m = a.clone().add(b).multiplyScalar(0.5);
  const geo = useMemo(() => new THREE.CylinderGeometry(r2, r1, 1, 18, 1, true), [r1, r2]);
  return (
    <group>
      <mesh geometry={geo} position={m} quaternion={q} scale={[1, len, 1]}>{children}</mesh>
      <mesh geometry={sph} position={a} scale={r1}>{children}</mesh>
      <mesh geometry={sph} position={b} scale={r2}>{children}</mesh>
    </group>
  );
};
const ik = (S: THREE.Vector3, T: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
  const dir = T.clone().sub(S); const d = Math.max(0.05, Math.min(dir.length(), (l1 + l2) * 0.998)); dir.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return { e: S.clone().addScaledVector(dir, a).addScaledVector(p, h), h: S.clone().addScaledVector(dir, d) };
};
const M: React.FC<{ c: string; r?: number; map?: THREE.Texture; side?: THREE.Side; em?: string; ei?: number }> = ({ c, r = 0.8, map, side, em, ei }) => (
  <meshStandardMaterial color={c} roughness={r} map={map} bumpMap={map} bumpScale={map ? 1.2 : 0} side={side} emissive={em ?? '#000'} emissiveIntensity={ei ?? 0} />
);

/* ------------ emociones ------------ */
interface Mood { by: number; ba: number; lid: number; c: number; w: number; o: number }
const MOODS = {
  calma: { by: 0, ba: 0, lid: 1, c: 0.15, w: 0.05, o: 0.02 },
  feliz: { by: 0.012, ba: 0.08, lid: 0.86, c: 1, w: 0.075, o: 0.28 },
  sonrisa: { by: 0.004, ba: 0.02, lid: 0.8, c: 1.15, w: 0.082, o: 0.05 },
  triste: { by: 0.008, ba: 0.42, lid: 0.72, c: -0.75, w: 0.052, o: 0.05 },
  miedo: { by: 0.028, ba: 0.34, lid: 1.22, c: -0.45, w: 0.05, o: 0.2 },
  shock: { by: 0.042, ba: 0.16, lid: 1.35, c: -0.15, w: 0.042, o: 0.62 },
  enojo: { by: -0.014, ba: -0.36, lid: 0.95, c: -0.6, w: 0.062, o: 0.4 },
  alivio: { by: 0.012, ba: 0.24, lid: 0.55, c: 0.5, w: 0.055, o: 0.08 },
  llanto: { by: 0.012, ba: 0.5, lid: 0.45, c: -0.9, w: 0.062, o: 0.24 },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

const mouthGeo = (w: number, o: number, c: number, grow: number, dz: number, part: 'all' | 'teeth') => {
  const N = 18, pos: number[] = [], idx: number[] = []; const y0 = -0.128;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1, x = t * (w + grow), arc = Math.sqrt(Math.max(0, 1 - t * t));
    const mid = y0 + c * 0.03 * (t * t - 0.35), h = (0.004 + o * 0.07) * arc + grow * 0.7 * (0.3 + 0.7 * arc);
    const top = mid + h * 0.45, bot = part === 'teeth' ? top - Math.min(0.014, h * 0.6) * (arc > 0.05 ? 1 : 0) : mid - h;
    for (const y of [top, bot]) pos.push(x, y, faceZ(x, y) + dz);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};

/* ------------ personajes ------------ */
export type Who = 'hijo' | 'mama' | 'doctor' | 'enfermera' | 'amigo';
const LOOK: Record<Who, { skin: string; lip: string; hair: string; iris: string; h: number; fem?: boolean }> = {
  hijo: { skin: '#e3a47c', lip: '#b8694f', hair: '#2e1c14', iris: '#6b3f1e', h: 1 },
  mama: { skin: '#dc9d78', lip: '#b34d4a', hair: '#54301f', iris: '#5a3a1c', h: 0.97, fem: true },
  doctor: { skin: '#e8b18e', lip: '#b46f58', hair: '#aeb4ba', iris: '#3f5c70', h: 1.08 },
  enfermera: { skin: '#b97a53', lip: '#a04840', hair: '#1d1412', iris: '#4a2c16', h: 0.98, fem: true },
  amigo: { skin: '#c98a60', lip: '#a05a42', hair: '#17100e', iris: '#4a2c16', h: 1.02 },
};
export type Outfit = 'sudadera' | 'bata' | 'cardigan' | 'medico' | 'uniforme' | 'pijama';
const FIT: Record<Outfit, { top: string; sleeve: string; pants: string; shoe: string; tex: 'knit' | 'cloth' | 'gown' }> = {
  sudadera: { top: '#1f8a86', sleeve: '#1f8a86', pants: '#2b3550', shoe: '#e9e4da', tex: 'knit' },
  bata: { top: '#bcdcea', sleeve: '#bcdcea', pants: '#e3a47c', shoe: '#f0f4f6', tex: 'gown' },
  cardigan: { top: '#b04a55', sleeve: '#b04a55', pants: '#4a4152', shoe: '#6a4338', tex: 'knit' },
  medico: { top: '#f1f4f6', sleeve: '#f1f4f6', pants: '#39424f', shoe: '#22252b', tex: 'cloth' },
  uniforme: { top: '#2f8fa3', sleeve: '#2f8fa3', pants: '#2f8fa3', shoe: '#f3f5f6', tex: 'cloth' },
  pijama: { top: '#e08a2e', sleeve: '#e08a2e', pants: '#5b6b8f', shoe: '#e9e4da', tex: 'knit' },
};

export interface ActorProps {
  who: Who; outfit: Outfit; f: number; pos?: V3; rot?: number; mirror?: boolean;
  hip?: V3; lean?: V3; head?: V3; gaze?: [number, number];
  handL?: V3; handR?: V3; footL?: V3; footR?: V3; walk?: number;
  mood?: MoodName | [MoodName, MoodName, number]; talk?: number; blink?: boolean; lid?: number;
  tears?: number; blood?: number; wet?: number; tattoo?: THREE.Texture; band?: boolean; apron?: boolean;
  itemL?: React.ReactNode; itemR?: React.ReactNode; legs?: boolean;
}

const Hand: React.FC<{ at: THREE.Vector3; from: THREE.Vector3; skin: string; s: 1 | -1; children?: React.ReactNode }> = ({ at, from, skin, s, children }) => {
  const q = new THREE.Quaternion().setFromUnitVectors(Y, at.clone().sub(from).normalize());
  return (
    <group position={at} quaternion={q}>
      <mesh geometry={sph} scale={[0.042, 0.05, 0.028]} position={[0, 0.028, 0]}><M c={skin} r={0.6} /></mesh>
      {[-0.027, -0.009, 0.009, 0.027].map((x, i) => (
        <mesh key={i} position={[x, 0.082 - Math.abs(i - 1.4) * 0.006, 0.008]} rotation={[0.35, 0, -x * 4]}><capsuleGeometry args={[0.0105, 0.036, 4, 10]} /><M c={skin} r={0.6} /></mesh>
      ))}
      <mesh position={[-s * 0.044, 0.04, 0.014]} rotation={[0.3, 0, s * 0.75]}><capsuleGeometry args={[0.012, 0.032, 4, 10]} /><M c={skin} r={0.6} /></mesh>
      {children}
    </group>
  );
};

export const Actor: React.FC<ActorProps> = (p) => {
  const { who, outfit, f, pos = [0, 0, 0], rot = 0, lean = [0, 0, 0], head = [0, 0, 0], gaze = [0, 0], walk } = p;
  const L = LOOK[who], F = FIT[outfit];
  const [m0, m1, mt] = Array.isArray(p.mood) ? p.mood : [p.mood ?? 'calma', p.mood ?? 'calma', 0] as [MoodName, MoodName, number];
  const A: Mood = MOODS[m0], B: Mood = MOODS[m1], k = clamp01(mt);
  const md = { by: mix(A.by, B.by, k), ba: mix(A.ba, B.ba, k), lid: mix(A.lid, B.lid, k), c: mix(A.c, B.c, k), w: mix(A.w, B.w, k), o: mix(A.o, B.o, k) };
  const seed = who.length * 13 + who.charCodeAt(0);
  const bl = ((f + seed * 7) % 97) / 7; const blink = p.blink === false ? 1 : bl < 1 ? Math.abs(1 - bl * 2) : 1;
  const lid = (p.lid ?? md.lid) * blink;
  const talk = p.talk ?? 0;
  const o = Math.round(mix(md.o, 0.12 + talk * 0.75, talk > 0.02 ? 0.85 : 0) * 40) / 40;
  const mw = Math.round(md.w * (1 - talk * 0.22) * 400) / 400;
  const geos = useMemo(() => ({ lip: mouthGeo(mw, o, md.c, 0.008, 0.0015, 'all'), in: mouthGeo(mw, o, md.c, 0, 0.004, 'all'), teeth: mouthGeo(mw * 0.86, o, md.c, 0, 0.006, 'teeth') }), [mw, o, md.c]);

  const breathe = Math.sin(f * 0.1 + seed) * 0.006;
  const W = walk ?? 0, moving = walk !== undefined;
  const hip = v(p.hip ?? [0, 0.74, 0]); if (moving) hip.y += Math.abs(Math.cos(W)) * 0.025 - 0.015;
  const qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(...lean));
  const loc = (a: V3) => v(a).applyQuaternion(qT).add(hip);
  const arm = (s: 1 | -1) => {
    const S = loc([s * 0.17, 0.355 + breathe, 0]); const sw = moving ? Math.sin(W + (s > 0 ? 0 : Math.PI)) : 0;
    const given = s > 0 ? p.handL : p.handR;
    const T = given ? v(given) : loc([s * 0.235, -0.1 + Math.abs(sw) * 0.08, 0.05 + sw * 0.22]);
    return { S, ...ik(S, T, 0.235, 0.225, v([s * 0.55, -0.5, -0.65])) };
  };
  const leg = (s: 1 | -1) => {
    const S = hip.clone().add(v([s * 0.085, -0.02, 0])); const a = W + (s > 0 ? Math.PI : 0);
    const given = s > 0 ? p.footL : p.footR;
    const T = given ? v(given) : v([s * 0.095, 0.075 + (moving ? Math.max(0, Math.cos(a)) * 0.13 : 0), moving ? Math.sin(a) * 0.24 : 0]);
    return { S, ...ik(S, T, 0.34, 0.33, v([0, 0.15, 1])) };
  };
  const arms = [arm(1), arm(-1)], legs = [leg(1), leg(-1)];
  const map = F.tex === 'knit' ? knit() : F.tex === 'gown' ? gown() : cloth();
  const smap = F.tex === 'knit' ? knit([3, 2]) : F.tex === 'gown' ? gown([2, 2]) : cloth([2, 2]);
  const lx = 0.088, ey = 0.018;
  const skinM = <M c={L.skin} r={0.58} />;
  const hairM = <M c={L.hair} r={0.62} />;
  const bare = outfit === 'bata';
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={[(p.mirror ? -1 : 1) * L.h, L.h, L.h]}>
      {/* piernas */}
      {p.legs !== false && legs.map((g, i) => (
        <group key={i}>
          <Bone a={g.S} b={g.e} r1={0.083} r2={0.066}><M c={F.pants} map={bare ? undefined : cloth([2, 3])} /></Bone>
          <Bone a={g.e} b={g.h} r1={0.066} r2={0.053}><M c={F.pants} map={bare ? undefined : cloth([2, 3])} /></Bone>
          <mesh geometry={sph} position={[g.h.x, g.h.y - 0.03, g.h.z + 0.04]} scale={[0.062, 0.045, 0.115]}><M c={F.shoe} r={0.6} /></mesh>
        </group>
      ))}
      {/* torso */}
      <group position={hip} quaternion={qT}>
        <mesh geometry={torsoGeo} scale={[1, 1 + breathe, 0.76]}><M c={F.top} map={map} /></mesh>
        {(outfit === 'medico' || outfit === 'bata') && <mesh geometry={skirtGeo} scale={[1, 1, 0.82]}><M c={F.top} map={map} side={THREE.DoubleSide} /></mesh>}
        <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.058, 0.066, 0.13, 18]} />{skinM}</mesh>
        {outfit === 'sudadera' || outfit === 'pijama' ? (
          <group>
            <mesh position={[0, 0.415, -0.02]} rotation={[Math.PI / 2 + 0.32, 0, 0]} scale={[1, 0.92, 1.15]}><torusGeometry args={[0.095, 0.036, 12, 28]} /><M c={F.top} map={smap} /></mesh>
            <mesh geometry={sph} position={[0, 0.37, -0.12]} scale={[0.11, 0.09, 0.055]}><M c={F.top} map={smap} /></mesh>
            {[-0.035, 0.035].map((x) => <mesh key={x} position={[x, 0.31, 0.128]} rotation={[-0.05, 0, 0]}><capsuleGeometry args={[0.0055, 0.11, 4, 8]} /><M c="#f3efe6" /></mesh>)}
            <mesh geometry={sph} position={[0, 0.07, 0.1]} scale={[0.1, 0.05, 0.036]}><M c={F.top} map={smap} /></mesh>
          </group>
        ) : null}
        {outfit === 'cardigan' && (
          <group>
            <mesh geometry={sph} position={[0, 0.36, 0.062]} scale={[0.062, 0.085, 0.07]}><M c="#f3e4cf" map={cloth([1, 1])} /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.048, 0.33, 0.118]} rotation={[-0.2, 0, s * 0.42]}><capsuleGeometry args={[0.013, 0.17, 4, 10]} /><M c="#8d3540" /></mesh>)}
            {[0.2, 0.12, 0.04].map((y) => <mesh key={y} geometry={sph} position={[0, y, 0.134]} scale={[0.012, 0.012, 0.006]}><M c="#f0d9a8" r={0.35} /></mesh>)}
          </group>
        )}
        {p.apron && <mesh geometry={torsoGeo} position={[0, -0.05, 0.012]} scale={[0.86, 0.72, 0.76]}><M c="#f2dcae" map={cloth()} /></mesh>}
        {outfit === 'medico' && (
          <group>
            <mesh geometry={sph} position={[0, 0.33, 0.055]} scale={[0.066, 0.115, 0.075]}><M c="#a9c6de" /></mesh>
            <mesh position={[0, 0.3, 0.134]} rotation={[-0.1, 0, 0]}><coneGeometry args={[0.024, 0.17, 4]} /><M c="#8a2230" /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.066, 0.31, 0.113]} rotation={[-0.15, s * 0.35, s * 0.3]}><boxGeometry args={[0.042, 0.19, 0.012]} /><M c="#ffffff" /></mesh>)}
            <mesh position={[0, 0.36, 0.045]} rotation={[1.25, 0, 0]}><torusGeometry args={[0.105, 0.009, 8, 32]} /><M c="#20262e" r={0.35} /></mesh>
            <mesh position={[0.07, 0.2, 0.134]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.012, 18]} /><meshStandardMaterial color="#cfd6dc" metalness={0.8} roughness={0.25} /></mesh>
          </group>
        )}
        {outfit === 'uniforme' && (
          <group>
            <mesh geometry={sph} position={[0, 0.375, 0.062]} scale={[0.052, 0.07, 0.066]}>{skinM}</mesh>
            <mesh position={[0.075, 0.25, 0.126]} rotation={[-0.05, 0.3, 0]}><boxGeometry args={[0.06, 0.04, 0.006]} /><M c="#ffffff" r={0.4} /></mesh>
          </group>
        )}
        {/* cabeza: pivote en el cuello */}
        <group position={[0, 0.49, 0.005]} rotation={[head[0], head[1], head[2]]}>
          <group position={[0, 0.225, 0.015]}>
            <mesh geometry={headGeo}>{skinM}</mesh>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.232, -0.012, -0.012]} rotation={[0, s * -0.35, s * -0.08]}>
                <mesh geometry={sph} scale={[0.022, 0.056, 0.038]}>{skinM}</mesh>
                <mesh geometry={sph} position={[s * 0.013, 0.003, 0.006]} scale={[0.013, 0.036, 0.022]}><M c={L.skin} r={0.9} em="#5a1408" ei={0.12} /></mesh>
              </group>
            ))}
            {p.tattoo && (
              <mesh geometry={p.mirror ? patchM : patch}>
                <meshStandardMaterial map={p.tattoo} transparent roughness={0.6} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            )}
            {/* mejillas y nariz */}
            {[-1, 1].map((s) => <mesh key={s} geometry={sph} position={[s * 0.118, -0.075, faceZ(0.118, -0.075) - 0.012]} scale={[0.042, 0.03, 0.016]} rotation={[0, s * 0.55, 0]}><meshStandardMaterial color="#e2745f" transparent opacity={0.34} roughness={0.7} /></mesh>)}
            <mesh geometry={sph} position={[0, -0.045, 0.232]} scale={[0.029, 0.026, 0.03]}>{skinM}</mesh>
            {/* ojos */}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * lx, ey, faceZ(lx, ey) - 0.03]} rotation={[0, s * 0.22, 0]} scale={[0.062, 0.07, 0.052]}>
                <mesh geometry={sph} rotation={[-gaze[1], gaze[0] - s * 0.17, 0]}><meshStandardMaterial map={eye(L.iris)} roughness={0.12} envMapIntensity={1.4} /></mesh>
                <mesh geometry={sph} position={[0.2 + gaze[0] * 0.35, 0.3 + gaze[1] * 0.4, 0.93]} scale={[0.12, 0.13, 0.07]}><meshBasicMaterial color="#fff" /></mesh>
                <group rotation={[Math.max(-0.85, 0.62 - 1.2 * lid), 0, s * md.ba * -0.35]}>
                  <mesh geometry={lidGeo} scale={1.07}><M c={L.skin} r={0.58} side={THREE.DoubleSide} /></mesh>
                  <mesh geometry={lashGeo} rotation={[Math.PI / 2, 0, 0]} scale={L.fem ? [1.12, 1.12, 1.5] : 1.08}><M c="#1c1110" /></mesh>
                </group>
                <group rotation={[mix(-0.62, 0.95, clamp01(lid)), 0, 0]}><mesh geometry={lidGeo} rotation={[Math.PI, 0, 0]} scale={1.06}><M c={L.skin} r={0.58} side={THREE.DoubleSide} /></mesh></group>
              </group>
            ))}
            {/* cejas */}
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.09, 0.115 + md.by, faceZ(0.09, 0.115 + md.by) + 0.004]} rotation={[-0.35, s * 0.42, Math.PI / 2 - s * (md.ba + 0.08)]} scale={[1, 1, 0.6]}>
                <capsuleGeometry args={[L.fem ? 0.0085 : 0.0125, 0.072, 6, 12]} />{hairM}
              </mesh>
            ))}
            {/* boca */}
            <mesh geometry={geos.lip}><M c={L.lip} r={0.5} side={THREE.DoubleSide} /></mesh>
            <mesh geometry={geos.in}><meshBasicMaterial color="#3a0f12" side={THREE.DoubleSide} /></mesh>
            {o > 0.1 && <mesh geometry={geos.teeth}><meshStandardMaterial color="#fffaf0" roughness={0.3} side={THREE.DoubleSide} /></mesh>}
            {/* pelo */}
            <mesh geometry={HAIR[who]}><M c={L.hair} r={0.6} side={THREE.DoubleSide} /></mesh>
            {who === 'hijo' && Array.from({ length: 17 }).map((_, i) => {
              const a = -1.5 + (i / 16) * 3, row = i % 2; const x = Math.sin(a) * (0.17 + row * 0.02), z = Math.cos(a) * (0.17 + row * 0.02);
              return <mesh key={i} geometry={sph} position={[x, 0.21 + row * 0.032 - Math.abs(a) * 0.022, z]} rotation={[0.55 + rnd(i) * 0.5, a, (rnd(i + 5) - 0.5) * 1.1]} scale={[0.036, 0.078, 0.032]}>{hairM}</mesh>;
            })}
            {who === 'hijo' && [0, 1, 2, 3].map((i) => <mesh key={i} geometry={sph} position={[-0.06 + i * 0.045, 0.3 + rnd(i) * 0.02, 0.02 - i * 0.03]} rotation={[-0.5, 0, 0.5 - i * 0.35]} scale={[0.03, 0.07, 0.03]}>{hairM}</mesh>)}
            {who === 'mama' && (
              <group>
                {[-1, 1].map((s) => <mesh key={s} geometry={sph} position={[s * 0.088, 0.178, 0.143]} rotation={[-0.45, s * 0.55, s * 1.05]} scale={[0.05, 0.118, 0.03]}>{hairM}</mesh>)}
                {[-1, 1].map((s) => <mesh key={s} geometry={sph} position={[s * 0.218, -0.03, 0.03]} rotation={[0, 0, s * 0.06]} scale={[0.042, 0.165, 0.072]}>{hairM}</mesh>)}
                <mesh geometry={sph} position={[0, -0.12, -0.15]} scale={[0.19, 0.17, 0.1]}>{hairM}</mesh>
                <mesh geometry={sph} position={[0.088, 0.2, 0.155]} rotation={[-0.45, 0.55, 1.05]} scale={[0.01, 0.095, 0.022]}><M c="#b9a294" /></mesh>
              </group>
            )}
            {who === 'enfermera' && (
              <group>
                <mesh geometry={sph} position={[0, 0.25, -0.16]} scale={[0.085, 0.08, 0.08]}>{hairM}</mesh>
                <mesh geometry={sph} position={[0.06, 0.19, 0.15]} rotation={[0.2, 0.3, 1.25]} scale={[0.048, 0.14, 0.04]}>{hairM}</mesh>
                <mesh position={[0, 0.285, 0.045]} rotation={[-0.25, 0, 0]}><cylinderGeometry args={[0.145, 0.12, 0.07, 28, 1, false]} /><M c="#ffffff" map={cloth()} /></mesh>
                <mesh position={[0, 0.285, 0.183]} rotation={[-0.42, 0, 0]}><boxGeometry args={[0.05, 0.016, 0.006]} /><M c="#d6293a" /></mesh>
                <mesh position={[0, 0.285, 0.183]} rotation={[-0.42, 0, 0]}><boxGeometry args={[0.016, 0.05, 0.007]} /><M c="#d6293a" /></mesh>
              </group>
            )}
            {who === 'amigo' && Array.from({ length: 46 }).map((_, i) => {
              const y = 0.42 + 0.56 * ((i + 0.5) / 46), a = i * 2.39996, r = Math.sqrt(1 - y * y); const z = Math.cos(a) * r, x = Math.sin(a) * r;
              return <mesh key={i} geometry={sph} position={[x * 0.262, (y - (z < 0 ? 0.22 : 0)) * 0.305, z * 0.255]} scale={0.052 + rnd(i) * 0.014}>{hairM}</mesh>;
            })}
            {who === 'doctor' && (
              <group>
                {[-1, 1].map((s) => (
                  <group key={s}>
                    <mesh position={[s * 0.09, 0.012, 0.236]} rotation={[0, s * 0.2, 0]}><torusGeometry args={[0.066, 0.0065, 10, 32]} /><meshStandardMaterial color="#2a2320" roughness={0.3} /></mesh>
                    <mesh position={[s * 0.195, 0.02, 0.12]} rotation={[0, s * -0.42, 0]}><boxGeometry args={[0.006, 0.008, 0.22]} /><M c="#2a2320" /></mesh>
                    <mesh geometry={sph} position={[s * 0.034, -0.092, 0.222]} rotation={[0, 0, s * 1.35]} scale={[0.015, 0.046, 0.015]}>{hairM}</mesh>
                  </group>
                ))}
                <mesh position={[0, 0.02, 0.246]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.005, 0.034, 4, 8]} /><M c="#2a2320" /></mesh>
              </group>
            )}
            {/* lagrimas, sangre, agua */}
            {(p.tears ?? 0) > 0 && [-1, 1].map((s) => (
              <group key={s}>
                {[0, 1].map((n) => { const t = ((f * 0.017 + n * 0.5 + (s > 0 ? 0.23 : 0)) % 1), y = -0.045 - t * 0.125, x = s * (0.092 + t * 0.012);
                  return <mesh key={n} geometry={sph} position={[x, y, faceZ(x, y) + 0.004]} scale={[0.0095, 0.0145, 0.007]}><meshStandardMaterial color="#a9dcff" roughness={0.05} transparent opacity={0.7 * p.tears! * Math.min(1, (1 - t) * 4)} /></mesh>; })}
                <mesh position={[s * 0.096, -0.1, faceZ(0.096, -0.1) + 0.001]} rotation={[0.35, s * 0.4, s * 0.08]}><capsuleGeometry args={[0.0042, 0.1, 4, 8]} /><meshStandardMaterial color="#bfe6ff" roughness={0.05} transparent opacity={0.3 * p.tears!} /></mesh>
              </group>
            ))}
            {(p.blood ?? 0) > 0 && (() => { const n = 7, b = p.blood!; return Array.from({ length: n }).map((_, i) => { const t = i / (n - 1); if (t > b) return null; const y = -0.066 - t * 0.046, x = -0.011 - t * 0.004;
              return <mesh key={i} geometry={sph} position={[x, y, faceZ(x, y) + (t < 0.2 ? 0.012 : 0.004)]} scale={[0.0058 + (Math.abs(t - b) < 0.17 ? 0.002 : 0), 0.0075, 0.005]}><meshStandardMaterial color="#a30d16" roughness={0.18} /></mesh>; }); })()}
            {(p.wet ?? 0) > 0 && Array.from({ length: 13 }).map((_, i) => { const x = (rnd(i) - 0.5) * 0.3, y = 0.14 - ((rnd(i + 3) * 0.3 + f * 0.0011 * (1 + rnd(i))) % 0.32);
              return <mesh key={i} geometry={sph} position={[x, y, faceZ(x, y) + 0.002]} scale={[0.006, 0.009, 0.005]}><meshStandardMaterial color="#e8f7ff" roughness={0.03} transparent opacity={0.75 * p.wet!} /></mesh>; })}
          </group>
        </group>
      </group>
      {/* brazos */}
      {arms.map((g, i) => {
        const wrist = g.e.clone().lerp(g.h, 0.86);
        return (
          <group key={i}>
            <Bone a={g.S} b={g.e} r1={0.066} r2={0.054}><M c={F.sleeve} map={smap} /></Bone>
            {outfit === 'bata' || outfit === 'uniforme'
              ? <Bone a={g.e} b={g.h} r1={0.043} r2={0.032}>{skinM}</Bone>
              : <><Bone a={g.e} b={wrist} r1={0.054} r2={0.046}><M c={F.sleeve} map={smap} /></Bone><Bone a={wrist} b={g.h} r1={0.032} r2={0.031}>{skinM}</Bone></>}
            {p.band && i === 0 && <Bone a={g.e.clone().lerp(g.h, 0.8)} b={g.e.clone().lerp(g.h, 0.93)} r1={0.041} r2={0.039}><M c="#f7f7f2" r={0.4} side={THREE.DoubleSide} /></Bone>}
            <Hand at={g.h} from={g.e} skin={L.skin} s={i === 0 ? 1 : -1}>{i === 0 ? p.itemL : p.itemR}</Hand>
          </group>
        );
      })}
    </group>
  );
};
