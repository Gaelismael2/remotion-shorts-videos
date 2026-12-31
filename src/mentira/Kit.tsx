import React, { useLayoutEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { glowText, halo, plaster, wood } from './textures';
import { clamp01, mix, mix3, noise, ramp, rnd, smooth, V3 } from './timing';

/** abre todos los encuadres de personaje */
export const WIDE = 1.27;
export interface Cam { p: V3; l: V3; fov?: number; roll?: number }
/** interpola entre dos camaras */
export const dolly = (a: Cam, b: Cam, t: number): Cam => ({
  p: mix3(a.p, b.p, t), l: mix3(a.l, b.l, t), fov: mix(a.fov ?? 34, b.fov ?? 34, t), roll: mix(a.roll ?? 0, b.roll ?? 0, t),
});
/** respiracion de camara en mano; amt en metros */
export const hand = (c: Cam, f: number, amt = 0.008): Cam => ({
  ...c, p: [c.p[0] + noise(f, 1) * amt, c.p[1] + noise(f, 2) * amt, c.p[2]], l: [c.l[0] + noise(f, 3) * amt, c.l[1] + noise(f, 4) * amt, c.l[2]],
});
export const shake = (c: Cam, f: number, hit: number, amt = 0.05, len = 22): Cam => {
  const t = f - hit; if (t < 0 || t > len) return c; const k = amt * Math.pow(1 - t / len, 2);
  const dx = Math.sin(t * 2.7) * k, dy = Math.cos(t * 3.3) * k;
  return { ...c, p: [c.p[0] + dx, c.p[1] + dy, c.p[2]], l: [c.l[0] - dx * 0.5, c.l[1] - dy, c.l[2]], roll: (c.roll ?? 0) + Math.sin(t * 2.1) * k * 0.5 };
};

const Rig: React.FC<{ cam: Cam; wide: number; env: number; bg: string; fog?: [string, number, number]; children: React.ReactNode }> = ({ cam, wide, env, bg, fog, children }) => {
  const { scene, camera, gl } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  scene.environmentIntensity = env; scene.background = new THREE.Color(bg);
  scene.fog = fog ? new THREE.Fog(...fog) : null;
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.p); c.up.set(0, 1, 0); c.lookAt(...cam.l); c.rotateZ(cam.roll ?? 0);
  c.fov = (cam.fov ?? 34) * wide; c.near = 0.03; c.far = 60; c.updateProjectionMatrix(); c.updateMatrixWorld();
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mat = m.material as THREE.Material; const solid = !mat.transparent && !(mat as THREE.MeshBasicMaterial).isMeshBasicMaterial && !m.userData.ns;
      m.castShadow = solid; m.receiveShadow = solid || !!m.userData.ns;
    });
  });
  return <>{children}</>;
};
export const Stage: React.FC<{ cam: Cam; env?: number; bg?: string; fog?: [string, number, number]; exposure?: number; wide?: number; blur?: number; children: React.ReactNode }> = ({ cam, env = 0.35, bg = '#0b0d12', fog, exposure = 1, wide = WIDE, blur = 0, children }) => (
  <ThreeCanvas width={1080} height={1920} shadows={{ type: THREE.PCFShadowMap }} dpr={1} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure }}
    style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
    <Rig cam={cam} wide={wide} env={env} bg={bg} fog={fog}>{children}</Rig>
  </ThreeCanvas>
);

/** Luz principal con sombra */
export const Key: React.FC<{ p: V3; to: V3; i: number; c?: string; a?: number; pen?: number; shadow?: boolean }> = ({ p, to, i, c = '#fff', a = 0.6, pen = 0.7, shadow = true }) => {
  const t = useMemo(() => new THREE.Object3D(), []);
  t.position.set(...to);
  return (
    <>
      <primitive object={t} />
      <spotLight position={p} target={t} intensity={i} color={c} angle={a} penumbra={pen} castShadow={shadow} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-radius={5} shadow-camera-near={0.3} shadow-camera-far={12} />
    </>
  );
};

export const Mat: React.FC<{ c?: string; r?: number; m?: number; map?: THREE.Texture; em?: string; ei?: number; bump?: number; ds?: boolean }> = ({ c = '#fff', r = 0.8, m = 0, map, em, ei = 0, bump = 0, ds }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} map={map} bumpMap={bump ? map : undefined} bumpScale={bump} emissive={em ?? '#000'} emissiveIntensity={ei} side={ds ? THREE.DoubleSide : THREE.FrontSide} />
);
export const Box: React.FC<{ p?: V3; s: V3; rot?: V3; children: React.ReactNode }> = ({ p, s, rot, children }) => <mesh position={p} rotation={rot}><boxGeometry args={s} />{children}</mesh>;
export const Cyl: React.FC<{ p?: V3; r: number; r2?: number; h: number; rot?: V3; children: React.ReactNode }> = ({ p, r, r2, h, rot, children }) => <mesh position={p} rotation={rot}><cylinderGeometry args={[r, r2 ?? r, h, 28]} />{children}</mesh>;
export const Ball: React.FC<{ p?: V3; s: V3 | number; rot?: V3; children: React.ReactNode }> = ({ p, s, rot, children }) => <mesh position={p} scale={s} rotation={rot}><sphereGeometry args={[1, 24, 18]} />{children}</mesh>;

/** Cuarto: piso + pared de fondo + laterales */
export const Room: React.FC<{ wall: THREE.Texture; floor: THREE.Texture; back?: number; w?: number; h?: number; skirt?: string; floorR?: number; left?: boolean; right?: boolean }> = ({ wall, floor, back = -1.5, w = 5, h = 3.2, skirt = '#efe6d6', floorR = 0.55, left = true, right = true }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.5]}><planeGeometry args={[w * 1.6, 8]} /><Mat map={floor} r={floorR} bump={0.8} /></mesh>
    <mesh position={[0, h / 2, back]}><planeGeometry args={[w, h]} /><Mat map={wall} r={0.92} /></mesh>
    {left && <mesh position={[-w / 2, h / 2, back + 3]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[6, h]} /><Mat map={wall} r={0.92} /></mesh>}
    {right && <mesh position={[w / 2, h / 2, back + 3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[6, h]} /><Mat map={wall} r={0.92} /></mesh>}
    <Box p={[0, 0.06, back + 0.015]} s={[w, 0.12, 0.03]}><Mat c={skirt} r={0.6} /></Box>
  </group>
);

/** La mentira que flota: siempre mira a camara */
export const Lie: React.FC<{ lines: string[]; p: V3; w?: number; f: number; on: number; cam: Cam; red?: boolean; force?: number }> = ({ lines, p, w: k = 1, f, on, cam, red, force = 1 }) => {
  const t = f - on; if (t < 0) return null;
  // ancho: siempre cabe en cuadro
  const dist = Math.hypot(cam.p[0] - p[0], cam.p[1] - p[1], cam.p[2] - p[2]);
  const w = k * 0.98 * 2 * dist * Math.tan((((cam.fov ?? 34) * WIDE) / 2) * (Math.PI / 180)) * 0.5625;
  // encendido: parpadeo de neon y luego respiracion
  const fl = t < 14 ? [0.9, 0.15, 0.8, 0.3, 1, 0.5, 1, 0.85, 1, 0.7, 1, 1, 1, 1][t] : 0.94 + 0.06 * Math.sin(t * 0.21);
  const pop = t < 9 ? 1 + 0.32 * Math.pow(1 - t / 9, 2) : 1;
  const tex = glowText(lines, red ? '#ff241c' : '#fff6e4', red ? '#ff0a12' : '#ffb14a');
  const img = tex.image as HTMLCanvasElement; const h = (w * img.height) / img.width;
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.p), new THREE.Vector3(...cam.l), new THREE.Vector3(0, 1, 0)));
  const y = p[1] + Math.sin(f * 0.07) * 0.012;
  return (
    <group>
      <group position={[p[0], y, p[2]]} quaternion={q} scale={pop}>
        {<mesh position={[0, 0, -0.06]} scale={[w * 1.5, h * 2.1, 1]} renderOrder={3}><planeGeometry /><meshBasicMaterial map={halo()} color={red ? '#100001' : '#2a1400'} transparent opacity={red ? 0.92 : 0.6} depthWrite={false} toneMapped={false} fog={false} /></mesh>}
        <mesh position={[0, 0, -0.05]} renderOrder={4} scale={[w * 1.5, h * 2, 1]}><planeGeometry /><meshBasicMaterial map={halo()} color={red ? '#ff1018' : '#ff9d3c'} transparent opacity={(red ? 0.2 : 0.1) * fl * force} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} /></mesh>
        <mesh scale={[w, h, 1]} renderOrder={5}><planeGeometry /><meshBasicMaterial map={tex} transparent opacity={fl} toneMapped={false} depthWrite={false} fog={false} /></mesh>
        <mesh scale={[w, h, 1]} position={[0, 0, 0.001]} renderOrder={6}><planeGeometry /><meshBasicMaterial map={tex} transparent opacity={(red ? 0.1 : 0.22) * fl * force} blending={THREE.AdditiveBlending} toneMapped={false} depthWrite={false} fog={false} /></mesh>
      </group>
      <pointLight position={[p[0], y - 0.05, p[2] + 0.28]} color={red ? '#ff1a1a' : '#ffb060'} intensity={(red ? 1.1 : 0.4) * fl * force} distance={5} decay={2} />
    </group>
  );
};

export const Dust: React.FC<{ f: number; n?: number; c?: string; box?: V3; at?: V3; o?: number }> = ({ f, n = 26, c = '#ffe8c0', box = [2.4, 2, 1.6], at = [0, 1.3, 0.2], o = 0.4 }) => (
  <group position={at}>
    {Array.from({ length: n }).map((_, i) => {
      const y = ((rnd(i + 0.5) + f * 0.0006 * (0.4 + rnd(i))) % 1) - 0.5;
      return <mesh key={i} position={[(rnd(i) - 0.5) * box[0] + noise(f * 0.5, i) * 0.05, y * box[1], (rnd(i + 0.2) - 0.5) * box[2]]} scale={0.003 + rnd(i + 0.8) * 0.004}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color={c} transparent opacity={o * Math.sin((y + 0.5) * Math.PI)} /></mesh>;
    })}
  </group>
);

/* ---------- utileria ---------- */
export const Phone: React.FC<{ lit?: string }> = ({ lit = '#7fc4ff' }) => (
  <group position={[0, 0.055, 0.035]}>
    <Box s={[0.07, 0.145, 0.011]}><Mat c="#14161b" r={0.3} /></Box>
    <mesh position={[0, 0, 0.0062]}><planeGeometry args={[0.062, 0.13]} /><meshBasicMaterial color={lit} toneMapped={false} /></mesh>
  </group>
);
export const Screwdriver: React.FC = () => (
  <group position={[0, 0.06, 0.03]}><Cyl r={0.014} h={0.1}><Mat c="#d8452f" r={0.4} /></Cyl><Cyl p={[0, 0.11, 0]} r={0.004} h={0.13}><Mat c="#cfd4d8" r={0.2} m={0.9} /></Cyl></group>
);
export const Table: React.FC<{ tone?: string; w?: number; d?: number; y?: number }> = ({ tone = '#7a4a28', w = 1.4, d = 0.8, y = 0.74 }) => (
  <group>
    <Box p={[0, y - 0.025, 0]} s={[w, 0.05, d]}><Mat map={wood(tone, [1.2, 0.8])} r={0.42} bump={0.6} /></Box>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={i} p={[a * (w / 2 - 0.08), y / 2 - 0.02, b * (d / 2 - 0.08)]} r={0.035} r2={0.025} h={y - 0.04}><Mat map={wood(tone)} r={0.5} /></Cyl>)}
  </group>
);
export const Sofa: React.FC<{ p?: V3; c?: string; w?: number; lift?: number }> = ({ p = [0, 0, 0], c = '#3d5a80', w = 1.9, lift = 0.1 }) => (
  <group position={p}>
    {[-1, 1].map((s) => <group key={s}>
      <mesh position={[s * (w / 2 - 0.09), 0.36 + lift, 0.02]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.13, 0.6, 8, 20]} /><Mat c={c} r={0.95} /></mesh>
      <Box p={[s * (w / 2 - 0.09), 0.2 + lift, 0.02]} s={[0.22, 0.34, 0.78]}><Mat c={c} r={0.95} /></Box>
      <Cyl p={[s * (w / 2 - 0.14), lift / 2, 0.3]} r={0.028} r2={0.02} h={lift + 0.02}><Mat map={wood('#5a3520')} /></Cyl>
      <mesh position={[s * (w / 4 - 0.055), 0.66 + lift, -0.25]} rotation={[-0.16, 0, Math.PI / 2]} scale={[1, 1, 0.5]}><capsuleGeometry args={[0.27, w / 2 - 0.72, 10, 24]} /><Mat c={c} r={0.95} /></mesh>
      <mesh position={[s * (w / 4 - 0.055), 0.33 + lift, 0.1]} rotation={[0, 0, Math.PI / 2]} scale={[0.36, 1, 1.15]}><capsuleGeometry args={[0.3, w / 2 - 0.78, 10, 24]} /><Mat c={c} r={0.95} /></mesh>
    </group>)}
    <Box p={[0, 0.15 + lift, 0]} s={[w - 0.1, 0.2, 0.72]}><Mat c={c} r={0.95} /></Box>
  </group>
);
export const Frame: React.FC<{ p: V3; s: [number, number]; map?: THREE.Texture; c?: string; edge?: string; rot?: V3 }> = ({ p, s, map, c = '#fff', edge = '#5a3a22', rot }) => (
  <group position={p} rotation={rot}>
    <Box s={[s[0] + 0.05, s[1] + 0.05, 0.025]}><Mat c={edge} r={0.5} /></Box>
    <mesh position={[0, 0, 0.0135]}><planeGeometry args={s} /><Mat map={map} c={c} r={0.7} /></mesh>
  </group>
);
export const WindowGlow: React.FC<{ p: V3; s: [number, number]; c: string; frame?: string; blinds?: boolean }> = ({ p, s, c, frame = '#f4efe4', blinds }) => (
  <group position={p}>
    <mesh><planeGeometry args={s} /><meshBasicMaterial color={c} /></mesh>
    {[-1, 0, 1].map((k) => <Box key={k} p={[k * s[0] / 2, 0, 0.02]} s={[k ? 0.06 : 0.03, s[1] + 0.06, 0.05]}><Mat c={frame} r={0.5} /></Box>)}
    {[-1, 0, 1].map((k) => <Box key={`h${k}`} p={[0, k * s[1] / 2, 0.02]} s={[s[0] + 0.06, k ? 0.06 : 0.03, 0.05]}><Mat c={frame} r={0.5} /></Box>)}
    {blinds && Array.from({ length: 12 }).map((_, i) => <Box key={`b${i}`} p={[0, s[1] / 2 - (i + 0.5) * (s[1] / 12), 0.06]} s={[s[0], 0.045, 0.012]} rot={[0.5, 0, 0]}><Mat c="#dfe8ec" r={0.6} /></Box>)}
  </group>
);
export const Plant: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.13, 0]} r={0.15} r2={0.11} h={0.26}><Mat c="#c0623c" /></Cyl>
    {Array.from({ length: 13 }).map((_, i) => <Ball key={i} p={[Math.sin(i * 2.4) * 0.13, 0.4 + rnd(i) * 0.26, Math.cos(i * 2.4) * 0.13]} s={[0.045, 0.15, 0.02]} rot={[Math.cos(i * 2.4) * 0.7, i, -Math.sin(i * 2.4) * 0.7]}><Mat c={i % 2 ? '#3f8a4c' : '#5aa352'} r={0.6} /></Ball>)}
  </group>
);
export const Monitor: React.FC<{ p: V3; rot?: number; f: number }> = ({ p, rot = 0, f }) => {
  const geo = useMemo(() => {
    const pos: number[] = [], idx: number[] = []; const N = 90;
    const beat = (x: number) => { const t = ((x % 30) + 30) % 30; return t < 1.5 ? t * 0.012 : t < 3 ? 0.018 - (t - 1.5) * 0.05 : t < 5 ? -0.057 + (t - 3) * 0.09 : t < 7 ? 0.12 - (t - 5) * 0.075 : t < 8.5 ? -0.03 + (t - 7) * 0.02 : 0; };
    for (let i = 0; i <= N; i++) { const x = (i / N - 0.5) * 0.4, y = beat(i + f); pos.push(x, y - 0.004, 0, x, y + 0.004, 0); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }, [f]);
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Box s={[0.5, 0.38, 0.08]}><Mat c="#dfe5e8" r={0.4} /></Box>
      <mesh position={[0, 0.01, 0.041]}><planeGeometry args={[0.44, 0.3]} /><meshBasicMaterial color="#06141a" /></mesh>
      <mesh position={[0, 0.03, 0.044]} geometry={geo}><meshBasicMaterial color="#4dffa0" toneMapped={false} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.1, 0.044]}><planeGeometry args={[0.4, 0.006]} /><meshBasicMaterial color="#4db8ff" /></mesh>
      <Cyl p={[0, -0.75, -0.02]} r={0.02} h={1.15}><Mat c="#b9c2c8" m={0.7} r={0.3} /></Cyl>
    </group>
  );
};
export const Bed: React.FC<{ p?: V3; blanket?: string; hospital?: boolean; legsUp?: boolean }> = ({ p = [0, 0, 0], blanket = '#a9cbd8', hospital, legsUp }) => (
  <group position={p}>
    <Box p={[0, 0.36, 0]} s={[0.95, 0.12, 2]}><Mat c={hospital ? '#d5dde1' : '#6d4527'} r={0.5} /></Box>
    <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.22]}><capsuleGeometry args={[0.45, 1.05, 10, 28]} /><Mat c="#f6f7f5" r={0.95} /></mesh>
    {hospital && <group position={[0, 0.85, -0.72]} rotation={[-0.5, 0, 0]}><mesh scale={[1, 1, 0.24]}><capsuleGeometry args={[0.4, 0.3, 10, 24]} /><Mat c="#ffffff" r={0.95} /></mesh></group>}
    <Box p={[0, hospital ? 0.75 : 0.6, -1.02]} s={[0.98, hospital ? 0.7 : 1, 0.05]}><Mat c={hospital ? '#c9d4da' : '#6d4527'} r={0.45} /></Box>
    {legsUp && <mesh position={[0, 0.6, 0.35]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.36]}><capsuleGeometry args={[0.44, 0.75, 12, 32]} /><Mat c={blanket} r={0.95} /></mesh>}
    {hospital && [-1, 1].map((s) => <Cyl key={s} p={[s * 0.5, 0.72, 0.1]} r={0.015} h={0.9} rot={[Math.PI / 2, 0, 0]}><Mat c="#c3ccd2" m={0.8} r={0.25} /></Cyl>)}
  </group>
);
export const Dog: React.FC<{ p: V3; rot: number; f: number; fear: number; growl: number; sniff?: number }> = ({ p, rot, f, fear, growl, sniff = 0 }) => {
  const tr = fear * Math.sin(f * 2.6) * 0.005; const fur = '#b87a42', cream = '#f0d9b5';
  const Fur = <Mat c={fur} r={0.9} />;
  return (
    <group position={[p[0] + tr, p[1], p[2]]} rotation={[0, rot, 0]}>
      <group position={[0, 0.3 - fear * 0.05, 0]} rotation={[fear * -0.1 + growl * 0.12, 0, 0]}>
        <Ball s={[0.125, 0.13, 0.24]}>{Fur}</Ball><Ball p={[0, -0.02, 0.13]} s={[0.115, 0.135, 0.13]}><Mat c={cream} r={0.9} /></Ball>
        <group position={[0, 0.03, -0.21]} rotation={[mix(-0.6, -2.5, fear), 0, mix(Math.sin(f * 0.6) * 0.5, 0, fear)]}><mesh position={[0, 0.1, 0]}><capsuleGeometry args={[0.028, 0.16, 6, 12]} />{Fur}</mesh></group>
        <group position={[0, 0.17 - fear * 0.05, 0.22 + sniff * 0.05]} rotation={[0.1 + sniff * Math.sin(f * 0.9) * 0.08 + growl * 0.12, 0, 0]}>
          <Ball s={[0.125, 0.115, 0.115]}>{Fur}</Ball>
          <Ball p={[0, -0.028, 0.115]} s={[0.066, 0.045, 0.085]}><Mat c={cream} r={0.85} /></Ball>
          <group rotation={[growl * 0.24, 0, 0]} position={[0, -0.05, 0.05]}><Ball p={[0, -0.018, 0.055]} s={[0.05, 0.02, 0.07]}><Mat c={cream} r={0.85} /></Ball></group>
          {growl > 0.1 && <><Ball p={[0, -0.064, 0.115]} s={[0.054, 0.016 * growl, 0.075]}><Mat c="#48141a" /></Ball>
            {[-0.04, -0.024, -0.008, 0.008, 0.024, 0.04].map((x) => <mesh key={x} position={[x, -0.062, 0.187 - Math.abs(x) * 0.7]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.008, (Math.abs(x) > 0.02 && Math.abs(x) < 0.03 ? 0.034 : 0.02) * growl, 8]} /><Mat c="#fffdf2" r={0.25} /></mesh>)}</>}
          <Ball p={[0, 0.0, 0.196]} s={[0.022, 0.017, 0.016]}><Mat c="#16100e" r={0.2} /></Ball>
          {[-1, 1].map((s) => <group key={s}>
            <Ball p={[s * 0.052, 0.036, 0.096]} s={[0.022, 0.024, 0.016]}><Mat c="#120a06" r={0.08} /></Ball>
            <mesh position={[s * 0.045, 0.045, 0.115]}><sphereGeometry args={[0.0055, 8, 8]} /><meshBasicMaterial color="#fff" /></mesh>
            <mesh position={[s * 0.05, 0.072, 0.1]} rotation={[0, 0, Math.PI / 2 + s * mix(-0.25, 0.5, Math.max(growl, 0))]}><capsuleGeometry args={[0.008, 0.032, 4, 8]} /><Mat c="#7a4a24" /></mesh>
            <Ball p={[s * 0.115, 0.045 - fear * 0.02, -0.02 - fear * 0.045]} s={[0.026, 0.085, 0.055]} rot={[fear * -0.9, 0, s * mix(0.35, 0.95, fear)]}><Mat c="#7a4a24" r={0.9} /></Ball>
          </group>)}
        </group>
      </group>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b], i) => <group key={i}><mesh position={[a * 0.07, 0.14, b * 0.14 + fear * 0.02]} rotation={[-fear * 0.15 * b, 0, 0]}><capsuleGeometry args={[0.034, 0.17, 6, 12]} />{Fur}</mesh><Ball p={[a * 0.07, 0.025, b * 0.14 + 0.02 + fear * 0.02]} s={[0.04, 0.026, 0.052]}><Mat c={cream} /></Ball></group>)}
    </group>
  );
};
export { ramp, smooth, plaster, clamp01 };
