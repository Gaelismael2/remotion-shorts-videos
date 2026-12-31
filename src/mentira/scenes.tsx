import React from 'react';
import { AbsoluteFill } from 'remotion';
import * as THREE from 'three';
import { Actor, tattooWorld } from './Actor';
import { Ball, Bed, Box, Cam, Cyl, Dog, dolly, Dust, Frame, hand, Key, Lie, Mat, Monitor, Phone, Plant, Room, Screwdriver, shake, Sofa, Stage, Table, WindowGlow } from './Kit';
import { Flash, Vignette } from './Overlay';
import { bracelet, brick, calendar, cloth, contract, folder, plaster, tattoo, tiles, wallpaper, wood } from './textures';
import { amp, at, clamp01, mix, mix3, ramp, rnd, V3 } from './timing';

export interface SV { f: number; g: number; dur: number }
const P = Math.PI;

/* ============ SETS ============ */
const Kitchen: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Room wall={tiles('#f3e3c4', '#cdb48c', 6, [2.6, 1.7])} floor={wood('#9a6238', [2, 2])} back={-1.35} />
    <Box p={[0, 0.43, -1.02]} s={[4.4, 0.86, 0.6]}><Mat c="#4d8a80" r={0.55} /></Box>
    <Box p={[0, 0.885, -1.0]} s={[4.5, 0.05, 0.66]}><Mat map={wood('#c08a55', [3, 0.4])} r={0.4} /></Box>
    {[-1.5, -0.75, 0, 0.75, 1.5].map((x) => <group key={x}><Box p={[x, 0.45, -0.715]} s={[0.68, 0.66, 0.02]}><Mat c="#5b9c91" r={0.5} /></Box><Ball p={[x + 0.24, 0.6, -0.69]} s={0.018}><Mat c="#e9c872" m={0.7} r={0.3} /></Ball></group>)}
    <Box p={[0, 1.93, -1.2]} s={[0.0001, 0.0001, 0.0001]}><Mat /></Box>
    <Box p={[0.95, 1.55, -1.24]} s={[1.0, 0.035, 0.22]}><Mat map={wood('#8a5530')} /></Box>
    {[0.58, 0.76, 0.95, 1.16].map((x, i) => <Cyl key={x} p={[x, 1.65, -1.24]} r={0.055} r2={0.05} h={0.15}><Mat c={['#d9583f', '#eec25e', '#3f7fa6', '#e8e0cf'][i]} r={0.35} /></Cyl>)}
    <WindowGlow p={[-0.95, 1.62, -1.33]} s={[0.8, 0.85]} c="#ffe6ae" />
    <Cyl p={[0.62, 0.99, -0.98]} r={0.15} h={0.17}><Mat c="#c4402f" r={0.3} /></Cyl><Cyl p={[0.62, 1.085, -0.98]} r={0.155} h={0.02}><Mat c="#e0e3e4" m={0.7} r={0.25} /></Cyl>
    {Array.from({ length: 7 }).map((_, i) => { const t = (f * 0.012 + i / 7) % 1; return <mesh key={i} position={[0.62 + Math.sin(t * 5 + i) * 0.05, 1.12 + t * 0.5, -0.95]} scale={0.035 + t * 0.07}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff" transparent opacity={0.13 * Math.sin(t * P)} depthWrite={false} /></mesh>; })}
    <Plant p={[-0.42, 0.91, -1.08]} s={0.5} />
    <group position={[0, 0, 0.62]}><Table w={1.5} d={0.6} y={0.8} tone="#a56a3c" /></group>
  </group>
);
const Plate: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}><Cyl r={0.15} r2={0.1} h={0.025}><Mat c="#fdfaf2" r={0.25} /></Cyl><Cyl p={[0, 0.013, 0]} r={0.118} h={0.004}><Mat c="#4d8a80" r={0.3} /></Cyl>
    <Ball p={[0.02, 0.025, 0.01]} s={[0.08, 0.035, 0.07]}><Mat c="#e08b3a" /></Ball><Ball p={[-0.05, 0.026, 0.03]} s={[0.04, 0.03, 0.04]}><Mat c="#5d9c46" /></Ball><Ball p={[0.05, 0.03, -0.045]} s={[0.045, 0.03, 0.035]}><Mat c="#f6ecd4" /></Ball></group>
);
const FriendRoom: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Room wall={wallpaper('#3d4a6b', '#465579')} floor={wood('#5c4030', [2, 2])} back={-0.95} />
    <Sofa p={[0, 0, -0.35]} c="#7a4b8c" w={2.1} />
    <Frame p={[-0.75, 1.72, -0.93]} s={[0.42, 0.56]} c="#e2603f" /><Ball p={[-0.75, 1.74, -0.905]} s={[0.13, 0.13, 0.005]}><Mat c="#ffd35c" /></Ball>
    <Frame p={[0.8, 1.78, -0.93]} s={[0.46, 0.34]} c="#58b0a6" />
    <Ball p={[0.62, 0.62, 0.02]} s={[0.17, 0.12, 0.17]}><Mat c="#f2c14e" map={cloth()} /></Ball>
    <Cyl p={[-0.52, 0.62, 0.1]} r={0.11} r2={0.08} h={0.14}><Mat c="#d8412f" r={0.5} /></Cyl>
    {Array.from({ length: 16 }).map((_, i) => <Ball key={i} p={[-0.52 + Math.sin(i * 2.4) * 0.07 * Math.sqrt(i / 16), 0.7 + (1 - i / 16) * 0.035, 0.1 + Math.cos(i * 2.4) * 0.07 * Math.sqrt(i / 16)]} s={0.024}><Mat c="#fff3cf" /></Ball>)}
    <pointLight position={[0, 1, 2]} color="#6fa8ff" intensity={2.6 + Math.sin(f * 0.5) * 0.5 + Math.sin(f * 1.3) * 0.3} />
  </group>
);
const Hospital: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Room wall={plaster('#d3e4e4')} floor={tiles('#dfe7e8', '#b9c7ca', 4, [3, 3])} back={-1.5} floorR={0.25} skirt="#8fb4b6" />
    <Box p={[0, 0.95, -1.49]} s={[5, 0.16, 0.02]}><Mat c="#6fa9ab" r={0.5} /></Box>
    <WindowGlow p={[1.25, 1.7, -1.48]} s={[1.0, 1.1]} c="#d8f0ff" blinds />
    <Monitor p={[-0.95, 1.42, -1.05]} rot={0.35} f={f} />
    <Cyl p={[0.82, 0.95, -0.95]} r={0.012} h={1.9}><Mat c="#c6cfd4" m={0.8} r={0.2} /></Cyl>
    <Box p={[0.82, 1.7, -0.95]} s={[0.11, 0.18, 0.045]}><meshStandardMaterial color="#cfeefb" transparent opacity={0.75} roughness={0.1} /></Box>
    <mesh position={[0, 3, 0]} rotation={[P / 2, 0, 0]}><planeGeometry args={[1.4, 0.4]} /><meshBasicMaterial color="#fff" /></mesh>
  </group>
);
const Corridor: React.FC = () => (
  <group>
    <mesh rotation={[-P / 2, 0, 0]} position={[0, 0, -3]}><planeGeometry args={[2.6, 12]} /><Mat map={tiles('#dde6e7', '#b3c2c6', 4, [2, 9])} r={0.18} /></mesh>
    <mesh rotation={[P / 2, 0, 0]} position={[0, 2.75, -3]}><planeGeometry args={[2.6, 12]} /><Mat c="#cfdadb" /></mesh>
    {[-1, 1].map((s) => <group key={s}>
      <mesh position={[s * 1.3, 1.4, -3]} rotation={[0, -s * P / 2, 0]}><planeGeometry args={[12, 2.8]} /><Mat map={plaster('#c9dcdc', [5, 1])} /></mesh>
      <Box p={[s * 1.28, 0.95, -3]} s={[0.05, 0.14, 12]}><Mat c="#5f9ea2" r={0.4} /></Box>
      {[-1.2, -3.6, -6].map((z) => <group key={z} position={[s * 1.28, 0, z]}><Box p={[0, 1.05, 0]} s={[0.06, 2.1, 0.95]}><Mat c="#8fb9bd" r={0.5} /></Box><Box p={[-s * 0.035, 1.55, 0]} s={[0.02, 0.4, 0.3]}><Mat c="#eafaff" em="#bfe9ff" ei={0.5} r={0.2} /></Box></group>)}
    </group>)}
    {[0.4, -1.6, -3.6, -5.6].map((z) => <mesh key={z} position={[0, 2.74, z]} rotation={[P / 2, 0, 0]}><planeGeometry args={[0.9, 0.3]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>)}
    <mesh position={[0, 1.4, -8.8]}><planeGeometry args={[2.6, 2.8]} /><meshBasicMaterial color="#e6f4f6" /></mesh>
    <Bed p={[0.78, 0, -4.2]} hospital />
  </group>
);
const Street: React.FC<{ open: number }> = ({ open }) => (
  <group>
    <mesh rotation={[-P / 2, 0, 0]} position={[0, 0, 4]}><planeGeometry args={[26, 14]} /><Mat map={tiles('#cbb79c', '#a5927a', 4, [9, 5])} r={0.9} /></mesh>
    <mesh position={[0, 5, -9]}><planeGeometry args={[60, 24]} /><meshBasicMaterial color="#ffb87a" /></mesh>
    {/* fachada con hueco de puerta */}
    <Box p={[-1.75, 1.6, -0.1]} s={[2.6, 3.2, 0.2]}><Mat map={plaster('#eebb78', [2, 2])} r={0.95} /></Box>
    <Box p={[1.75, 1.6, -0.1]} s={[2.6, 3.2, 0.2]}><Mat map={plaster('#eebb78', [2, 2])} r={0.95} /></Box>
    <Box p={[0, 2.68, -0.1]} s={[0.9, 1.04, 0.2]}><Mat map={plaster('#eebb78', [1, 1])} r={0.95} /></Box>
    <Box p={[0, 3.25, -0.05]} s={[6.3, 0.12, 0.45]}><Mat c="#a9502f" /></Box>
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.49, 1.1, 0]} s={[0.09, 2.2, 0.26]}><Mat map={wood('#7a4522')} /></Box>)}
    <Box p={[0, 2.2, 0]} s={[1.07, 0.1, 0.26]}><Mat map={wood('#7a4522')} /></Box>
    <group position={[-0.44, 0, -0.05]} rotation={[0, open * 1.75, 0]}><Box p={[0.44, 1.08, 0]} s={[0.88, 2.14, 0.05]}><Mat map={wood('#2f6f72', [1, 2])} r={0.5} /></Box><Ball p={[0.8, 1.05, 0.045]} s={0.032}><Mat c="#e9c260" m={0.8} r={0.25} /></Ball></group>
    <mesh position={[0, 1.3, -2.2]}><planeGeometry args={[4, 3]} /><Mat map={wallpaper('#d9b07a', '#cfa36b')} em="#ffb765" ei={0.25} /></mesh>
    <mesh rotation={[-P / 2, 0, 0]} position={[0, 0.005, -1.2]}><planeGeometry args={[4, 2.2]} /><Mat map={wood('#8a5530', [2, 1])} /></mesh>
    <WindowGlow p={[-1.65, 1.5, 0.02]} s={[0.85, 0.95]} c="#ffdf9a" frame="#7a4522" /><WindowGlow p={[1.65, 1.5, 0.02]} s={[0.85, 0.95]} c="#ffdf9a" frame="#7a4522" />
    <Plant p={[-0.82, 0, 0.25]} s={1.15} /><Plant p={[0.84, 0, 0.25]} s={1} />
    <Cyl p={[0.72, 2.05, 0.08]} r={0.05} r2={0.07} h={0.17}><Mat c="#fff2c8" em="#ffc76b" ei={1.6} /></Cyl>
    {/* vecinos para la carrera */}
    {[-6.6, -11, 6.6, 11].map((x, i) => <group key={x} position={[x, 0, -0.3]}><Box p={[0, 1.7, 0]} s={[4, 3.4, 0.4]}><Mat map={i % 2 ? brick([2, 2]) : plaster(['#7fb0a8', '#d98d74'][i >> 1])} c={i % 2 ? '#fff' : '#fff'} /></Box><WindowGlow p={[-0.9, 1.6, 0.22]} s={[0.8, 0.9]} c="#ffe3a6" /><Box p={[0.8, 1.05, 0.21]} s={[0.85, 2.1, 0.05]}><Mat map={wood('#6b3d22')} /></Box></group>)}
  </group>
);
const Bedroom: React.FC = () => (
  <group>
    <Room wall={wallpaper('#7f95a8', '#889eb1')} floor={wood('#a06d42', [2, 2])} back={-1.6} />
    <Bed p={[-1.05, 0, -0.5]} blanket="#d9853b" legsUp />
    <WindowGlow p={[0.95, 1.65, -1.58]} s={[0.85, 0.95]} c="#ffcf96" />
    <Frame p={[-0.95, 1.8, -1.58]} s={[0.5, 0.66]} c="#e25a42" edge="#222" /><Cyl p={[-0.95, 1.85, -1.55]} r={0.14} h={0.006} rot={[P / 2, 0, 0]}><Mat c="#fbe5b0" /></Cyl>
    <Frame p={[-0.3, 1.62, -1.58]} s={[0.32, 0.32]} c="#3d7d8c" edge="#222" />
    <Box p={[1.0, 0.38, -1.25]} s={[1.0, 0.76, 0.5]}><Mat map={wood('#8a5530')} /></Box>
    {[0, 1, 2, 3, 4].map((i) => <Box key={i} p={[0.68 + i * 0.05, 0.9, -1.25]} s={[0.04, 0.26 - (i % 3) * 0.03, 0.18]}><Mat c={['#c8463a', '#e6b34c', '#3f7f8e', '#efe4cf', '#5a4a7a'][i]} /></Box>)}
    <mesh rotation={[-P / 2, 0, 0]} position={[0.25, 0.006, 0.35]}><circleGeometry args={[0.85, 40]} /><Mat c="#c65b46" map={cloth([8, 8])} /></mesh>
  </group>
);
const Dining: React.FC<{ sway?: number; lamp?: number; lift?: number }> = ({ sway = 0, lamp = 1, lift = 0 }) => (
  <group>
    <Room wall={wallpaper('#5d4438', '#664b3d')} floor={wood('#5a3823', [2, 2])} back={-1.7} skirt="#3a271c" />
    <Table w={1.35} d={0.78} tone="#7a4726" />
    <Box p={[1.35, 0.5, -1.4]} s={[1.0, 1.0, 0.45]}><Mat map={wood('#4d2d1b')} /></Box><Plant p={[1.35, 1, -1.4]} s={0.6} />
    <Frame p={[-0.95, 1.65, -1.68]} s={[0.36, 0.46]} c="#b59a76" /><Ball p={[-0.95, 1.67, -1.66]} s={[0.08, 0.1, 0.006]}><Mat c="#d49b74" /></Ball><Ball p={[-0.95, 1.75, -1.655]} s={[0.085, 0.055, 0.006]}><Mat c="#2e1c14" /></Ball>
    <group position={[0, 3 + lift, 0.1]} rotation={[0, 0, sway]}>
      <Cyl p={[0, -0.35, 0]} r={0.008} h={0.8}><Mat c="#1a1412" /></Cyl><Cyl p={[0, -0.8, 0]} r={0.07} r2={0.26} h={0.2}><Mat c="#8c2f2a" r={0.4} ds /></Cyl>
      <Ball p={[0, -0.89, 0]} s={0.055}><meshBasicMaterial color="#ffe6b0" toneMapped={false} /></Ball>
      <pointLight position={[0, -1.02, 0]} color="#ffbd72" intensity={3.0 * lamp} decay={2} />
    </group>
  </group>
);
const Folder: React.FC<{ p: V3; rot?: V3; open?: number; s?: number; hl1?: number; hl2?: number; reveal?: boolean }> = ({ p, rot = [0, 0, 0], open = 0, s = 0.3, hl1 = 0, hl2 = 0, reveal }) => {
  const H = s * 1.367; const hl = (y: number, h: number, t: number) => (t > 0 ? <mesh position={[-s * 0.44 + (s * 0.86 * t) / 2, y, 0.0028]}><planeGeometry args={[s * 0.86 * t, h]} /><meshBasicMaterial color="#ffe04a" transparent blending={THREE.MultiplyBlending} premultipliedAlpha toneMapped={false} depthWrite={false} /></mesh> : null);
  return (
    <group position={p} rotation={rot}><group rotation={[-P / 2, 0, 0]}>
      <Box p={[0, 0, -0.004]} s={[s * 1.04, H * 1.03, 0.005]}><Mat c="#c79a55" /></Box>
      <mesh><planeGeometry args={[s, H]} /><Mat map={contract(reveal)} r={0.75} /></mesh>
      {hl(H * 0.232, H * 0.155, hl1)}{hl(-H * 0.306, H * 0.155, hl2)}
      <group position={[-s * 0.52, 0, 0.002]} rotation={[0, -open * P * 0.97, 0]}>
        <mesh position={[s * 0.52, 0, 0.003]}><planeGeometry args={[s * 1.04, H * 1.03]} /><Mat map={folder()} r={0.75} /></mesh>
        <mesh position={[s * 0.52, 0, 0.002]} rotation={[0, P, 0]}><planeGeometry args={[s * 1.04, H * 1.03]} /><Mat c="#c79a55" /></mesh>
        {open < 0.02 && <><mesh position={[s * 0.96, 0, 0.006]}><planeGeometry args={[s * 0.17, s * 0.17]} /><Mat c="#a81420" r={0.35} /></mesh></>}
      </group>
    </group></group>
  );
};

/* ============ ESCENAS ============ */
const S1: React.FC<SV> = ({ f, g }) => {
  const a = at(1, 'flota'), m = at(1, 'Arriba'), am = at(1, 'Arriba', 1), h = at(1, 'Pero'), d = at(1, 'el'), up = at(1, 'y'), ig = at(1, 'Sobreviviste');
  if (f < a || (f >= m && f < am)) {
    const close = f >= m, t = close ? ramp(f, m, am) : ramp(f, 0, a);
    const cam = hand(close ? dolly({ p: [0.12, 1.5, 1.75], l: [0, 1.62, -0.2], fov: 33 }, { p: [-0.05, 1.5, 1.55], l: [0, 1.62, -0.2], fov: 33 }, t) : dolly({ p: [-0.6, 1.55, 2.5], l: [0, 1.5, -0.2], fov: 36 }, { p: [-0.25, 1.5, 2.1], l: [0, 1.55, -0.2], fov: 36 }, t), f);
    const give = close ? 1 : ramp(f, 10, 45);
    return (<><Stage cam={cam} env={0.4} bg="#3a2a18"><Kitchen f={f} /><Key p={[-1.6, 2.7, 2]} to={[0, 1.2, -0.2]} i={34} c="#ffdcae" /><pointLight position={[1.2, 1.9, -0.8]} intensity={2.2} color="#ffb56b" />
      <Actor who="mama" outfit="cardigan" apron f={f} pos={[0, 0, -0.18]} rot={-0.05} mood={['sonrisa', 'triste', close ? ramp(f, at(1, 'No'), at(1, 'hambre') + 8) * 0.45 : 0]} head={[0.06, noiseY(f) * 0.12, Math.sin(f * 0.06) * 0.05]} gaze={[0, close && f > at(1, 'hambre') ? -0.25 : -0.05]} lean={[0.08 * give, 0, 0]} handL={[0.17, 0.98, 0.3 + give * 0.1]} handR={[-0.17, 0.98, 0.3 + give * 0.1]} />
      <Plate p={[0, 0.965, 0.16 + give * 0.1]} s={1.1} />
      <Lie lines={['“NO TENGO HAMBRE”']} p={[0, 1.93, -0.15]} f={f} on={close ? m - 20 : 4} cam={cam} /></Stage><Vignette a={0.45} /></>);
  }
  if (f < m || f < h) {
    const close = f >= am; const cam = hand(close ? dolly({ p: [0.25, 1.2, 1.75], l: [0, 1.34, -0.2], fov: 33 }, { p: [0.1, 1.2, 1.55], l: [0, 1.34, -0.2], fov: 33 }, ramp(f, am, h)) : dolly({ p: [0.75, 1.2, 2.3], l: [0, 1.22, -0.2], fov: 35 }, { p: [0.45, 1.2, 2.0], l: [0, 1.25, -0.2], fov: 35 }, ramp(f, a, m)), f);
    const talking = close && f >= at(1, 'Ya') ? amp(g + f) : 0;
    return (<><Stage cam={cam} env={0.28} bg="#10131f"><FriendRoom f={f} /><Key p={[1.8, 2.4, 1.8]} to={[0, 1, -0.2]} i={20} c="#ffc58f" />
      <Actor who="amigo" outfit="pijama" f={f} pos={[0, 0, -0.2]} hip={[0, 0.5, -0.02]} lean={[-0.14, 0.05, 0]} footL={[0.16, 0.09, 0.62]} footR={[-0.16, 0.09, 0.66]} mood="sonrisa" talk={talking} head={[0.05, -0.12 + Math.sin(f * 0.05) * 0.08, 0.12]} gaze={[close && f > at(1, 'saliendo') ? 0.4 : -0.25, close && f > at(1, 'saliendo') ? 0.3 : 0]} handL={[0.265, 1.12, 0.05]} handR={[-0.42, 0.72, 0.26]} itemL={<group rotation={[0, -1.2, 0]}><Phone /></group>} />
      <Lie lines={['“YA VOY SALIENDO”']} p={[0, 1.7, -0.2]} f={f} on={close ? am - 20 : a + 6} cam={cam} /></Stage><Vignette a={0.55} /></>);
  }
  if (f < d) {
    const t = ramp(f, h, d); const wake = ramp(f, h + 8, h + 40); const cam = hand(dolly({ p: [0.85, 1.55, 1.2], l: [0, 0.98, -0.45], fov: 36 }, { p: [0.55, 1.4, 0.85], l: [0, 1.06, -0.45], fov: 34 }, t), f);
    return (<><Stage cam={cam} env={0.45} bg="#cfe0e3"><Hospital f={g + f} /><Key p={[-1.2, 2.8, 1.4]} to={[0, 0.9, -0.3]} i={24} c="#eef8ff" /><Bed hospital legsUp />
      <Actor who="hijo" outfit="bata" f={f} band blink={false} pos={[0, 0, -0.35]} hip={[0, 0.62, 0]} lean={[-0.42 + wake * 0.12, 0, 0]} legs={false} head={[0.1, 0.35 - wake * 0.3, 0.12 * (1 - wake)]} mood={['calma', 'miedo', wake]} lid={mix(0, 1.1, wake) * (f > h + 30 && f < h + 35 ? 0.1 : 1)} gaze={[Math.sin(f * 0.13) * 0.4 * wake, 0.1]} handL={[0.24, 0.72, 0.42]} handR={[-0.24, 0.72, 0.42]} /></Stage>
      <Vignette a={0.5} /><Flash f={f} at={h} len={8} a={0.9} /></>);
  }
  const t = ramp(f, d, up), rise = ramp(f, up, up + 45), late = ramp(f, ig, ig + 60);
  const base = dolly(dolly({ p: [0.1, 1.2, 1.25], l: [0, 1.52, -0.3], fov: 36 }, { p: [0.03, 1.25, 1.1], l: [0, 1.56, -0.3], fov: 36 }, t), { p: [0, 1.32, 1.22], l: [0, 1.76, -0.3], fov: 38 }, rise);
  const cam = shake(hand(dolly(base, { p: [0, 1.36, 1.08], l: [0, 1.78, -0.3], fov: 38 }, late), f), f, ig, 0.03);
  const dim = 1 - 0.55 * ramp(f, ig - 25, ig);
  return (<><Stage cam={cam} env={0.42 * dim} bg="#cfe0e3"><Hospital f={g + f} /><Key p={[1.3, 2.7, 1.5]} to={[0, 1.5, -0.3]} i={24 * dim} c="#eef8ff" />
    <Actor who="doctor" outfit="medico" f={f} pos={[0, 0, -0.3]} lean={[0.1, 0, 0]} mood={['calma', 'sonrisa', ramp(f, d + 4, at(1, 'sonrio') + 6)]} head={[0.12 - late * 0.05, Math.sin(f * 0.04) * 0.06, Math.sin(f * 0.05) * 0.04]} handL={[0.1, 1.0, 0.27]} handR={[-0.12, 1.0, 0.27]} />
    <Box p={[0, 1.06, 0.06]} s={[0.24, 0.31, 0.014]} rot={[-0.55, 0, 0]}><Mat c="#7a4a2a" /></Box>
    <Lie red lines={['“SOBREVIVISTE', 'AL ACCIDENTE”']} p={[0, 2.09, -0.28]} f={f} on={ig} cam={cam} force={1.2} /></Stage>
    <Vignette a={0.45 + (1 - dim) * 0.6} /><Flash f={f} at={ig} c="#ff1414" a={0.5} /></>);
};
const noiseY = (f: number) => Math.sin(f * 0.045);

const S2: React.FC<SV> = ({ f, g }) => {
  const ch = at(2, 'Me', 1), iv = at(2, 'Me', 2), co = at(2, 'y'), sp = at(2, 'Solo'), ig = at(2, 'instante') + 2;
  if (f < iv) {
    const touch = ramp(f, ch, ch + 14); const beat = Math.max(0, Math.sin((f - ch) * 0.21)) * touch;
    const cam = hand(dolly({ p: [0.15, 1.3, 0.75], l: [0, 1.22, -0.45], fov: 33 }, { p: [-0.05, 1.18, 0.62], l: [0, 1.12, -0.45], fov: 36 }, ramp(f, ch - 6, iv)), f, 0.012);
    return (<><Stage cam={cam} env={0.4} bg="#cfe0e3"><Hospital f={g + f} /><Key p={[-1.3, 2.6, 1.3]} to={[0, 1, -0.3]} i={20} c="#eef8ff" /><Bed hospital legsUp /><pointLight position={[0.1, 1.05, 0.05]} color="#ff5a4a" intensity={0.5 * beat} />
      <Actor who="hijo" outfit="bata" band f={f} pos={[0, 0, -0.35]} hip={[0, 0.62, 0]} lean={[-0.12 + Math.sin(f * 0.35) * 0.02, 0, 0]} legs={false} head={[0.05 + touch * 0.28, 0, 0.03]} mood={['shock', 'miedo', touch]} gaze={[0, -touch * 0.4]} handL={[0.26, 0.72, 0.4]} handR={mix3([-0.26, 0.72, 0.4], [0.02, 0.93, 0.15], touch)} /></Stage><Vignette a={0.55} /></>);
  }
  if (f < co) {
    const pull = ramp(f, iv + 6, iv + 13), rise = ramp(f, iv + 12, co); const hL: V3 = [0.2, 0.86 + rise * 0.1, 0.42];
    const cam = shake(hand({ p: [0.55, 1.42, 1.25], l: [0.08, 1.05, -0.1], fov: 38 }, f, 0.02), f, iv + 11, 0.03, 12);
    return (<><Stage cam={cam} env={0.4} bg="#cfe0e3"><Hospital f={g + f} /><Key p={[1.3, 2.6, 1.6]} to={[0, 1, 0]} i={22} c="#eef8ff" /><Bed hospital legsUp />
      <Actor who="hijo" outfit="bata" band f={f} pos={[0, 0, -0.3 + rise * 0.15]} hip={[0, 0.62 + rise * 0.12, 0]} lean={[0.1 + rise * 0.1, 0.1, 0]} legs={false} head={[0.35, 0.25, 0]} mood="enojo" gaze={[0.2, -0.4]} handL={hL} handR={pull < 0.02 ? [0.12, 0.92, 0.4] : mix3([0.12, 0.92, 0.4], [-0.38, 1.18, 0.35], pull)} />
      {Array.from({ length: 16 }).map((_, i) => { const t = i / 15; const end: V3 = mix3([0.21, 0.92, 0.12], [-0.32, 1.22 + Math.sin(f * 0.5) * 0.04, 0.1], pull); const q = mix3([0.82, 1.6, -0.95], end, t); return <Ball key={i} p={[q[0], q[1] - Math.sin(t * P) * 0.28, q[2]]} s={[0.009, 0.05, 0.009]} rot={[0.9, 0, 0.9]}><Mat c="#d8f3ff" r={0.1} /></Ball>; })}</Stage><Vignette a={0.5} /></>);
  }
  const walk = ramp(f, co, co + 40), nurse = f >= sp - 6; const zS = mix(1.9, 0.62, walk);
  const rise = ramp(f, ig - 8, ig + 28);
  const cam = shake(hand(nurse ? dolly({ p: [-0.18, 1.5, 1.05], l: [0.02, 1.52, -0.3], fov: 35 }, { p: [-0.06, 1.42, 1.02], l: [0, 1.72, -0.3], fov: 39 }, rise) : dolly({ p: [1.05, 1.6, 2.2], l: [0, 1.35, 0.3], fov: 40 }, { p: [0.8, 1.55, 1.9], l: [0, 1.4, 0.1], fov: 38 }, walk), f, nurse ? 0.008 : 0.02), f, ig, 0.025);
  const dim = 1 - 0.55 * ramp(f, ig - 6, ig + 4); const back = ramp(f, ig, ig + 20);
  const react = f > at(2, 'arriba');
  const cam2 = react ? hand({ p: [0.32, 1.5, -0.55], l: [-0.02, 1.52, 0.65], fov: 33 }, f, 0.014) : cam;
  return (<><Stage cam={cam2} env={0.38 * dim} bg="#cfe0e3" fog={['#d5e6e8', 5, 14]}><Corridor /><Key p={[0.5, 2.7, 1.2]} to={[0, 1.2, -0.2]} i={20 * dim} c="#f0faff" a={0.8} /><pointLight position={[0, 2.4, -2.5]} intensity={5 * dim} color="#e0f4ff" />
    {!react && <Actor who="enfermera" outfit="uniforme" f={f} pos={[0, 0, -0.3]} mood={nurse ? 'sonrisa' : 'calma'} talk={f >= sp && f < at(2, 'leve') + 16 ? amp(g + f) : 0} head={[0, -0.1 + Math.sin(f * 0.05) * 0.05, Math.sin(f * 0.07) * 0.05]} handL={[0.1, 0.98, 0.24]} handR={[-0.12, 0.98, 0.24]} />}
    {!react && <Box p={[-0.01, 1.0, 0.0]} s={[0.24, 0.31, 0.014]} rot={[-0.5, 0, 0]}><Mat c="#e8edf0" /></Box>}
    {(!nurse || react) && <Actor who="hijo" outfit="bata" band f={f} pos={[react ? 0 : -0.3, 0, zS + (react ? back * 0.05 : 0)]} rot={P} walk={walk < 0.98 ? (f - co) * 0.34 : undefined} mood={react ? 'shock' : 'miedo'} talk={0} head={[react ? -0.16 : 0, 0, 0]} gaze={[0, react ? 0.35 : 0]} lean={[walk < 0.98 ? 0.1 : react ? -0.08 : 0, 0, 0]} handL={walk > 0.9 ? [0.27, 0.95, 0.32] : undefined} handR={walk > 0.9 ? [-0.27, 0.95, 0.32] : undefined} />}
    {react && <pointLight position={[0, 1.95, -0.1]} color="#ff1a1a" intensity={1.1} />}
    {!react && <Lie red lines={['“SOLO FUE UN', 'GOLPE LEVE”']} p={[0, 2.03, -0.28]} f={f} on={ig} cam={cam} />}</Stage>
    <Vignette a={0.4 + (1 - dim) * 0.6} /><Flash f={f} at={ig} c="#ff1414" a={0.4} /></>);
};

const S3: React.FC<SV> = ({ f, g }) => {
  const op = at(3, 'Cuando'), hug = at(3, 'me'), say = at(3, 'Te'), lk = at(3, 'Levante'), up = at(3, 'y', 1);
  const sun = <><Key p={[3.2, 3.6, 4]} to={[0, 1.2, 0.3]} i={95} c="#ffc27d" a={0.5} /><hemisphereLight args={['#ffd9b0', '#8a5a48', 0.75]} /></>;
  if (f < op) {
    const x = mix(-7.6, -1.6, f / op); const cam = hand({ p: [x + 1.7, 1.35, 3.0], l: [x + 0.12, 1.12, 0.9], fov: 38 }, f * 2.2, 0.04);
    return (<><Stage cam={cam} env={0.35} bg="#ffb87a" fog={['#ffc08a', 6, 16]}><Street open={0} />{sun}<Key p={[x + 2.4, 3, 4]} to={[x, 1, 0.9]} i={50} c="#ffd0a0" />
      <Actor who="hijo" outfit="sudadera" band f={f} pos={[x, 0, 0.95]} rot={P / 2 - 0.25} walk={f * 0.55} lean={[0.24, 0, 0]} mood="miedo" head={[-0.12, 0, 0]} /></Stage><Vignette a={0.4} /></>);
  }
  const open = ramp(f, at(3, 'abrio') - 4, at(3, 'puerta') + 8);
  const h = ramp(f, hug - 4, hug + 16); const sob = Math.sin(f * 0.5) * 0.012 * h;
  const mZ = mix(-0.62, 0.42, ramp(f, hug - 22, hug + 8)), sZ = 0.8;
  const M0: V3 = [0.075 * h + (f >= lk && f < up ? 0.16 : 0), 0, mZ], H0: V3 = [mix(0.2, -0.075, h) - (f >= up ? 0.3 : 0), 0, sZ];
  let cam: Cam;
  if (f < hug - 10) cam = hand(dolly({ p: [-0.85, 1.55, 2.6], l: [0.0, 1.36, 0], fov: 34 }, { p: [-0.75, 1.52, 2.1], l: [0.0, 1.4, 0], fov: 32 }, ramp(f, op, hug)), f, 0.01);
  else if (f < lk) cam = hand(dolly({ p: [2.1, 1.45, 1.0], l: [0, 1.36, 0.6], fov: 34 }, { p: [1.55, 1.48, 1.25], l: [0, 1.4, 0.6], fov: 32 }, ramp(f, hug, lk)), f, 0.008);
  else if (f < up) cam = hand(dolly({ p: [-0.3, 1.62, -0.12], l: [-0.12, 1.52, 0.8], fov: 34 }, { p: [-0.29, 1.62, -0.06], l: [-0.12, 1.54, 0.8], fov: 33 }, ramp(f, lk, up)), f, 0.008);
  else cam = hand(dolly({ p: [0.3, 1.6, 2.0], l: [0.08, 1.46, 0.4], fov: 32 }, { p: [0.1, 1.86, 1.95], l: [0.05, 1.98, 0.4], fov: 34 }, ramp(f, up + 2, at(3, 'nada') + 8)), f, 0.005);
  const pov = f >= up; const calm = ramp(f, at(3, 'Estaba') - 8, at(3, 'verdad'));
  return (<><Stage cam={cam} env={0.35} bg="#ffb87a"><Street open={open} />{sun}<pointLight position={[0.1, 2.0, -0.9]} color="#ffbe72" intensity={2.4} /><pointLight position={cam.p} color="#ffd9b8" intensity={0.8} />
    <Actor who="mama" outfit="cardigan" f={f} pos={M0} rot={0} mood={[f < op + 20 ? 'calma' : 'llanto', 'alivio', calm * 0.5 + (f >= say && f < lk ? 0.35 : 0)]} tears={ramp(f, at(3, 'rompio'), at(3, 'llorar'))} talk={f >= say && f < at(3, 'muchisimo') + 25 ? amp(g + f) * 0.8 : 0} lean={[0.09 * h + sob, 0, -0.06 * h]} head={[0.1 * h + sob * 2, -0.1 * h, -0.22 * h]} handL={h > 0 ? mix3([0.3, 1.1, 0.35], [0.05, 1.0, 0.52], h) : [0.25, 0.85, 0.12]} handR={h > 0 ? mix3([-0.35, 1.1, 0.35], [-0.3, 1.08, 0.5], h) : [-0.14, 1.12, 0.16]} />
    {!(pov && f > up + 40) && <Actor who="hijo" outfit="sudadera" band f={f} pos={H0} rot={P} mood={f < lk ? ['miedo', 'alivio', h] : 'miedo'} lean={[0.07 * h, 0, -0.06 * h]} head={[f >= lk ? -0.05 - ramp(f, lk + 4, lk + 26) * 0.3 : 0.12 * h, -0.12 * h, -0.2 * h * (f >= lk ? 0.4 : 1)]} gaze={[f >= lk ? -0.1 : 0, f >= lk ? ramp(f, lk + 4, lk + 22) * 0.5 : 0]} handL={h > 0.02 ? mix3([0.25, 0.85, 0.2], [0.02, 0.97, 0.5], h) : undefined} handR={h > 0.02 ? mix3([-0.25, 0.85, 0.2], [-0.28, 1.05, 0.5], h) : undefined} />}
    <Dust f={f} at={[0, 1.8, 0.9]} c="#fff0cc" o={0.7} n={34} /></Stage><Vignette a={0.4} />
    {pov && <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% 38%, rgba(255,236,190,${0.3 * calm}), transparent)` }} />}</>);
};

const S4: React.FC<SV> = ({ f }) => {
  const dg = at(4, 'Mi', 1), bk = at(4, 'retrocedio'), gr = at(4, 'empezo'), ba = at(4, 'Me', 1), mr = at(4, 'me', 2), tn = at(4, 'y', 1), n7 = at(4, '07');
  if (f < ba) {
    const back = ramp(f, bk, gr + 4), grr = ramp(f, gr - 4, gr + 12), dz = back * 0.55; const relax = f < dg;
    let cam: Cam;
    if (relax) cam = hand(dolly({ p: [0.6, 1.5, 2.3], l: [0.1, 1.35, 0], fov: 34 }, { p: [0.4, 1.5, 1.8], l: [0.1, 1.42, 0], fov: 33 }, ramp(f, 0, dg)), f);
    else if (f < gr + 8) cam = hand(dolly({ p: [2.15, 0.8, 0.35], l: [0, 0.66, 0.16], fov: 40 }, { p: [2.2, 0.75, 0.2], l: [0, 0.6, 0.0], fov: 42 }, back), f, 0.012);
    else cam = hand(dolly({ p: [0.28, 0.42, 0.42], l: [-0.42, 0.4, -0.55], fov: 36 }, { p: [0.1, 0.4, 0.14], l: [-0.42, 0.41, -0.55], fov: 36 }, ramp(f, gr + 8, ba)), f, 0.016);
    const dogP: V3 = [mix(0.02, -0.36, back), 0, mix(-0.12, -0.12 - dz, back) + (relax ? -0.3 : 0)];
    const flinch = ramp(f, bk + 4, bk + 16);
    return (<><Stage cam={cam} env={0.34} bg="#2a323c"><Bedroom /><Key p={[1.9, 2.6, 2]} to={[-0.1, 0.8, 0]} i={36} c="#ffd2a0" a={0.7} /><pointLight position={[-1.4, 1.8, 1]} color="#7fb2ff" intensity={1.6} />
      {relax ? <Actor who="hijo" outfit="sudadera" band f={f} pos={[0.1, 0, mix(-0.5, 0, ramp(f, 0, 50))]} walk={f < 48 ? f * 0.22 : undefined} mood={['calma', 'alivio', ramp(f, 4, 25)]} head={[-0.1 + ramp(f, 14, 40) * 0.12, 0, 0.05]} handR={f > 34 ? [-0.02, 0.98, 0.2] : undefined} />
        : f < gr + 8 && <Actor who="hijo" outfit="sudadera" band f={f} pos={[0.28, 0, 0.62]} rot={P + 0.36} hip={[0, 0.42, 0]} lean={[0.34 - flinch * 0.22, 0, 0]} footL={[0.12, 0.075, 0.18]} footR={[-0.12, 0.075, -0.16]} mood={['sonrisa', 'miedo', flinch]} head={[0.1, 0, 0]} gaze={[0, -0.3]} handR={mix3([-0.06, 0.52, 0.46], [-0.16, 0.8, 0.32], flinch)} handL={[0.2, 0.45, 0.24]} />}
      <Dog p={dogP} rot={0.35 + (f > gr + 8 ? 0.22 : 0)} f={f} fear={ramp(f, bk - 3, bk + 10)} growl={grr} sniff={f < bk ? 1 : 0} />
      <Dust f={f} /></Stage><Vignette a={0.45 + grr * 0.25} /></>);
  }
  const wall = tiles('#bcd3d2', '#8ea9aa', 5, [1.4, 1.4]);
  if (f < mr) {
    const up = ramp(f, at(4, 'agua') - 2, at(4, 'agua') + 14); const sc = Math.sin(f * 0.6) * 0.03 * (1 - up);
    const cam = hand(dolly({ p: [0.12, 1.2, 1.45], l: [0, 1.26, 0], fov: 34 }, { p: [0, 1.42, 1.25], l: [0, 1.4, 0], fov: 34 }, ramp(f, ba, mr)), f);
    return (<><Stage cam={cam} env={0.4} bg="#24343a"><Room wall={wall} floor={wall} back={-1.1} w={3} /><Key p={[0.6, 2.7, 1.6]} to={[0, 1.1, 0]} i={24} c="#eafcff" /><Box p={[0.75, 1.1, -1.05]} s={[0.8, 2.1, 0.05]}><Mat c="#e8efee" r={0.5} /></Box>
      <Actor who="hijo" outfit="sudadera" band f={f} mood="miedo" wet={0.4 + up} lid={mix(0.1, 1.2, up)} lean={[mix(0.26, 0.1, up), 0, 0]} head={[mix(0.2, 0.02, up), 0, 0]} handL={[0.12, mix(1.24 + sc, 0.95, up), mix(0.42, 0.42, up)]} handR={[-0.12, mix(1.24 - sc, 0.95, up), mix(0.42, 0.42, up)]} />
      <Box p={[0, 0.86, 0.5]} s={[0.85, 0.12, 0.45]}><Mat c="#fbfdfd" r={0.15} /></Box><Cyl p={[0, 0.98, 0.68]} r={0.018} h={0.17}><Mat c="#dfe6e8" m={0.9} r={0.12} /></Cyl>
      {up < 0.9 && Array.from({ length: 26 }).map((_, i) => { const t = (f * 0.055 + rnd(i)) % 1; return <Ball key={i} p={[(rnd(i + 2) - 0.5) * 0.34, 1.32 - t * 0.4, 0.42 + (rnd(i + 4) - 0.5) * 0.16]} s={[0.006, 0.011, 0.006]}><meshStandardMaterial color="#e4f7ff" roughness={0.02} transparent opacity={0.8} /></Ball>; })}</Stage><Vignette a={0.45} /></>);
  }
  // espejo real: hueco en la pared + personaje reflejado
  const turn = ramp(f, tn - 6, tn + 34), push = ramp(f, tn + 4, at(4, 'numero') + 14), hit = ramp(f, n7 - 3, n7 + 5);
  const pose = { mood: 'miedo' as const, wet: 0.8, lean: [0.05, turn * 0.32, 0] as V3, head: [0.06 * turn, turn * 1.18, -0.06 * turn] as V3, gaze: [turn * -0.5, 0] as [number, number], handR: mix3([-0.22, 0.95, 0.4], [-0.3, 1.24, 0.12], turn), handL: [0.22, 0.95, 0.4] as V3 };
  const T = tattooWorld([0.05, 0, -1.55], pose.lean, pose.head);
  const cam = shake(hand(dolly(dolly({ p: [-0.25, 1.56, 1.45], l: [0.04, 1.45, -0.6], fov: 34 }, { p: [T[0] - 0.06, 1.47, -0.5], l: [T[0] - 0.06, T[1], T[2]], fov: 30 }, push), { p: [T[0] - 0.05, T[1] + 0.03, T[2] + 0.75], l: [T[0] - 0.045, T[1] - 0.005, T[2]], fov: 28 }, hit), f, 0.006 * (1 - push * 0.7)), f, n7, 0.012, 16);
  return (<><Stage wide={1} cam={cam} env={0.36} bg="#1d2b30">
    {/* pared con hueco */}
    {([[-1.3, 1.5, 1.7, 3.2], [1.3, 1.5, 1.7, 3.2], [0, 0.55, 0.9, 1.3], [0, 2.65, 0.9, 1.2]] as const).map(([x, y, w, h], i) => <mesh key={i} position={[x, y, -0.5]}><planeGeometry args={[w, h]} /><Mat map={tiles('#bcd3d2', '#8ea9aa', 5, [w / 1.2, h / 1.2])} r={0.35} /></mesh>)}
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.45, 1.62, -0.49]} s={[0.05, 0.92, 0.05]}><Mat c="#e9eef0" m={0.5} r={0.25} /></Box>)}{[1.17, 2.07].map((y) => <Box key={y} p={[0, y, -0.49]} s={[0.95, 0.05, 0.05]}><Mat c="#e9eef0" m={0.5} r={0.25} /></Box>)}
    <Box p={[0, 0.9, -0.25]} s={[0.9, 0.12, 0.45]}><Mat c="#fbfdfd" r={0.15} /></Box>
    <mesh position={[0, 1.5, -2.7]}><planeGeometry args={[4, 3.4]} /><Mat map={wall} /></mesh>
    <Key p={[1.0, 2.4, -0.2]} to={[0, 1.4, -1.55]} i={11} c="#e6faff" /><pointLight position={[-0.6, 1.7, -0.9]} intensity={0.7} color="#bfe6ff" /><pointLight position={[0, 2.5, 0.5]} intensity={2} color="#dff6ff" />
    <pointLight position={[0.35, 1.5, -1.2]} intensity={0.5 * hit * (0.7 + 0.3 * Math.sin(f * 0.4))} color="#ff2a2a" />
    {push < 0.45 && <Actor who="hijo" outfit="sudadera" f={f} pos={[0.4, 0, 0.45]} rot={P} {...pose} />}
    <Actor who="hijo" outfit="sudadera" mirror f={f} pos={[0.05, 0, -1.55]} tattoo={tattoo()} {...pose} /></Stage>
    <Vignette a={0.5 + hit * 0.3} r={mix(45, 30, hit)} /><Flash f={f} at={n7} c="#ff1414" a={0.3} /></>);
};

const S5: React.FC<SV> = ({ f }) => {
  const v = at(5, 'Volvi'), dr = at(5, 'cajon'), fo = at(5, 'y'), no = at(5, 'No', 1), er = at(5, 'era', 1), yo = at(5, 'Yo'), el = at(5, 'El', 1), mu = at(5, 'muerto');
  const dresser = (o: number) => <group>
    <Box p={[0, 0.42, -0.05]} s={[1.1, 0.6, 0.55]}><Mat map={wood('#7d4a28', [1.4, 0.8])} r={0.45} bump={0.6} /></Box>
    <Box p={[0, 0.97, -0.05]} s={[1.16, 0.045, 0.6]}><Mat map={wood('#8d5630', [1.4, 0.5])} r={0.35} bump={0.6} /></Box>
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.54, 0.83, -0.05]} s={[0.04, 0.26, 0.55]}><Mat map={wood('#7d4a28')} /></Box>)}
    <group position={[0, 0, o * 0.42]}><Box p={[0, 0.83, 0.23]} s={[1.02, 0.22, 0.03]}><Mat map={wood('#94592f', [1.2, 0.4])} r={0.4} bump={0.6} /></Box><Box p={[0, 0.745, 0]} s={[0.98, 0.015, 0.46]}><Mat map={wood('#b98a5a')} /></Box>{[-1, 1].map((s) => <Box key={s} p={[s * 0.49, 0.82, 0]} s={[0.015, 0.16, 0.46]}><Mat map={wood('#b98a5a')} /></Box>)}
      <Cyl p={[0, 0.83, 0.25]} r={0.02} h={0.02} rot={[P / 2, 0, 0]}><Mat c="#d6b25a" m={0.85} r={0.25} /></Cyl><Box p={[0, 0.825, 0.262]} s={[0.005, 0.014, 0.003]}><Mat c="#111" /></Box>
      <Folder p={[0.02, 0.765, 0.03]} rot={[0, 0.16, 0]} s={0.29} />
      <Box p={[-0.33, 0.762, -0.02]} s={[0.14, 0.012, 0.18]} rot={[0, -0.4, 0]}><Mat c="#e8ddc6" /></Box><Box p={[0.36, 0.765, 0.05]} s={[0.12, 0.02, 0.16]} rot={[0, 0.5, 0]}><Mat c="#3d6f84" /></Box></group>
  </group>;
  if (f < v || (f >= yo && f < el)) {
    const t2 = f >= yo; const t = t2 ? ramp(f, yo, el) : ramp(f, 0, v);
    const cam = hand(dolly({ p: [0.25, 1.42, 1.5], l: [0, 1.42, 0], fov: 33 }, { p: [0.05, 1.44, 1.2], l: [0, 1.44, 0], fov: 32 }, t), f, 0.01);
    return (<><Stage cam={cam} env={0.2} bg="#141a24"><Bedroom /><Key p={[1.6, 2.4, 1.4]} to={[0, 1.2, 0]} i={14} c="#ffc792" /><pointLight position={[-1, 1.6, 0.8]} color="#5b8cff" intensity={2} />{t2 && <pointLight position={[0, 1.0, 0.55]} color="#fff1d0" intensity={0.8} />}
      <Actor who="hijo" outfit="sudadera" band f={f} mood={t2 ? ['miedo', 'shock', t] : ['calma', 'miedo', 0.6]} tears={t2 ? ramp(f, yo + 25, el) * 0.8 : 0} head={t2 ? [0.26 - t * 0.2, 0, 0.04] : [0.05, Math.sin(f * 0.09) * 0.25, 0]} gaze={t2 ? [0, mix(-0.45, 0, t)] : [Math.sin(f * 0.12) * 0.5, 0]} handL={t2 ? [0.14, 0.98 + Math.sin(f * 1.9) * 0.004, 0.33] : [0.02, 1.1, 0.2]} handR={t2 ? [-0.14, 0.98 + Math.sin(f * 1.7) * 0.004, 0.33] : [-0.18, 0.96, 0.2]} />
      {t2 && <group position={[0, 1.04 + Math.sin(f * 1.9) * 0.003, 0.36]} rotation={[0.9, 0, 0]}><Folder p={[0, 0, 0]} s={0.26} /></group>}<Dust f={f} o={0.3} /></Stage><Vignette a={0.65} /></>);
  }
  if (f < no) {
    const force = f >= at(5, 'forcé') && f < dr + 8; const o = ramp(f, dr + 6, at(5, 'llave') + 12), jig = force ? Math.sin(f * 1.5) * 0.012 : 0; const grab = ramp(f, fo + 10, at(5, 'sellada'));
    const cam = shake(hand(dolly({ p: [0.12, 1.72, 1.05], l: [0, 0.86, 0.3], fov: 40 }, { p: [0.02, 1.86, 0.62], l: [0.01, 0.78, 0.38], fov: 36 }, ramp(f, dr, at(5, 'encontre') + 20)), f, 0.01), f, dr + 7, 0.025, 14);
    return (<><Stage wide={1.1} cam={cam} env={0.22} bg="#17110d"><mesh rotation={[-P / 2, 0, 0]}><planeGeometry args={[6, 6]} /><Mat map={wood('#5c3b25', [2, 2])} /></mesh>{dresser(o)}<Key p={[-0.7, 2.6, 1.1]} to={[0, 0.8, 0.25]} i={24} c="#ffcf9c" a={0.45} />
      <Actor who="hijo" outfit="sudadera" band f={f} pos={[0, 0, 1.12]} rot={P} lean={[0.12, 0, 0]} legs={false} head={[-0.9, 0, 0]} handR={o < 0.05 ? [-0.02 + jig, 0.965 + jig * 0.5, 0.585] : grab > 0 ? mix3([-0.42, 0.95, 0.3], [-0.14, 0.86, 0.5], grab) : [-0.3, 0.95, 0.35]} handL={o < 0.05 ? [0.26, 1.0, 0.72] : mix3([0.3, 0.87, 0.5], [0.12, 0.86, 0.5], grab)} itemR={o < 0.3 ? <Screwdriver /> : undefined} />
    </Stage><Vignette a={0.6} /></>);
  }
  // contrato
  const open = ramp(f, er - 16, er + 12), h1 = ramp(f, at(5, 'clonacion') - 2, at(5, 'memoria') + 12), h2 = ramp(f, mu - 6, mu + 22);
  const A: Cam = { p: [0.02, 1.72, 0.16], l: [0, 0.8, 0.0], fov: 48 };
  let cam: Cam = f < el ? dolly(A, { p: [0, 1.56, 0.0], l: [0, 0.8, -0.04], fov: 48, roll: -0.03 }, ramp(f, er + 4, at(5, 'memoria'))) : dolly({ p: [0, 1.62, 0.05], l: [0, 0.8, 0], fov: 48 }, { p: [0, 1.53, 0.26], l: [0, 0.8, 0.17], fov: 48, roll: 0.035 }, ramp(f, el + 6, mu));
  cam = shake(hand(cam, f, 0.006), f, mu, 0.012, 18);
  return (<><Stage wide={1} cam={cam} env={0.24} bg="#120d0a"><Box p={[0, 0.76, 0]} s={[1.6, 0.05, 1.2]}><Mat map={wood('#6d4124', [1.6, 1.2])} r={0.4} bump={0.6} /></Box><Key p={[-0.7, 2.3, 0.4]} to={[0, 0.8, 0]} i={16} c="#ffe0b4" a={0.42} />
    <Folder p={[0, 0.8, 0]} s={0.36} reveal={f >= el} open={open} hl1={h1} hl2={f >= el ? h2 : 0} />
    <Actor who="hijo" outfit="sudadera" band f={f} pos={[0, 0, 0.86]} rot={P} legs={false} lean={[0.05, 0, 0]} handL={open > 0.02 && open < 0.98 ? mix3([0.22, 0.87, 0.66], [0.42, 0.95, 0.7], open) : [0.25 + open * 0.02, 0.86, 0.68 - (f >= el ? 0.06 : 0)]} handR={[-0.25, 0.86, 0.68]} /></Stage>
    <Vignette a={0.6 + h2 * 0.2} /><Flash f={f} at={mu} c="#ff1414" a={0.22} /></>);
};

const MOM: V3 = [0, 0, -0.72];
const S6: React.FC<SV> = ({ f, g }) => {
  const thr = at(6, 'aventé'), hit = at(6, 'sobre') + 3, gr = at(6, 'Le', 1), el = at(6, 'Ella'), q = at(6, 'No'), te = at(6, 'te', 1);
  const fly = clamp01((f - thr - 4) / (hit - thr - 4)); const sway = hit < f ? Math.sin((f - hit) * 0.16) * 0.05 * Math.exp(-(f - hit) / 90) : 0;
  const fp: V3 = f < thr + 4 ? [0.16, 1.05, 0.62] : [mix(0.16, 0, fly), mix(1.1, 0.752, fly * fly) + Math.sin(fly * P) * 0.12, mix(0.55, 0.02, fly)];
  const lights = (k = 1) => <><Key p={[0.1, 2.05, 0.1]} to={[0, 0.7, -0.05]} i={9 * k} c="#ffc27c" a={1.1} pen={1} /><pointLight position={[-1.7, 1.7, 0.6]} color="#4d6fb5" intensity={2.2} /><pointLight position={[1.4, 1.9, -1.2]} color="#ff9b5a" intensity={0.9} /></>;
  const son = (extra: object) => <Actor who="hijo" outfit="sudadera" band f={f} pos={[0, 0, 1.0]} rot={P} mood="enojo" {...extra} />;
  if (f < gr) {
    const cam = shake(hand(dolly({ p: [1.35, 1.75, 1.7], l: [0, 1.0, 0.1], fov: 42 }, { p: [1.15, 1.72, 1.45], l: [0, 1.0, -0.2], fov: 38 }, ramp(f, 8, hit)), f, 0.014), f, hit, 0.06, 18);
    const arm = f < thr ? [-0.14, 1.12, 0.32] as V3 : mix3([-0.14, 1.3, 0.12], [-0.1, 0.92, 0.46], ramp(f, thr, thr + 8));
    return (<><Stage cam={cam} env={0.12} bg="#0c0908"><Dining sway={sway} />{lights()}{son({ walk: f < 20 ? f * 0.3 : undefined, handR: arm, lean: [0.1 + ramp(f, thr, hit) * 0.12, 0, 0] })}
      <Actor who="mama" outfit="cardigan" f={f} pos={MOM} mood={['triste', 'miedo', ramp(f, hit - 4, hit + 6)]} handL={[0.08, 1.05, 0.2]} handR={[-0.08, 1.05, 0.2]} lean={[-ramp(f, hit, hit + 6) * 0.08, 0, 0]} />
      <Folder p={fp} rot={[(1 - fly) * 0.5, 0.2 + (1 - fly) * 1.2, (1 - fly) * 0.3]} s={0.27} />
      {f > hit && f < hit + 26 && Array.from({ length: 18 }).map((_, i) => { const t = (f - hit) / 26, a = rnd(i) * 6.3; return <mesh key={i} position={[Math.cos(a) * (0.15 + t * 0.25), 0.76 + t * 0.1 * rnd(i + 3), Math.sin(a) * (0.18 + t * 0.2)]} scale={0.012 + t * 0.02}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#d8b48a" transparent opacity={0.3 * (1 - t)} /></mesh>; })}</Stage><Vignette a={0.7} /></>);
  }
  if (f < el) {
    const cam = hand(dolly({ p: [0.3, 1.38, -0.5], l: [0, 1.4, 1], fov: 33 }, { p: [0.18, 1.4, -0.3], l: [0, 1.42, 1], fov: 32 }, ramp(f, gr, el)), f * 1.6, 0.016);
    return (<><Stage cam={cam} env={0.12} bg="#0c0908"><mesh position={[0, 1.6, 3.2]} rotation={[0, P, 0]}><planeGeometry args={[6, 3.4]} /><Mat map={wallpaper('#5d4438', '#664b3d')} /></mesh><Dining sway={sway} />{lights(1.5)}<pointLight position={[-0.5, 1.7, 0]} color="#ffb473" intensity={1} />
      {son({ talk: f < at(6, 'verdad') + 14 ? Math.max(0.12, amp(g + f)) : 0, lean: [0.16 + Math.sin(f * 0.4) * 0.02, 0, 0], head: [-0.05 + amp(g + f) * -0.08, 0, 0], tears: 0.7, handL: [0.24, 0.8, 0.42], handR: [-0.24, 0.8, 0.42] })}</Stage><Vignette a={0.7} /></>);
  }
  const t = ramp(f, el, q + 60), t2 = ramp(f, te - 20, te + 60);
  const cam = hand(dolly(dolly({ p: [-0.32, 1.42, 0.95], l: [0, 1.32, -0.7], fov: 34 }, { p: [-0.12, 1.42, 0.62], l: [0, 1.38, -0.7], fov: 33 }, t), { p: [0, 1.42, 0.42], l: [0, 1.42, -0.7], fov: 31 }, t2), f, 0.007);
  return (<><Stage cam={cam} env={0.1} bg="#0c0908"><Dining lamp={0.75 + 0.05 * Math.sin(f * 0.9) * Math.sin(f * 0.23)} />{lights(0.8)}<pointLight position={[-0.35, 1.55, 0.2]} color="#ffb98a" intensity={0.45} />
    <Folder p={[0, 0.752, 0.02]} rot={[0, 0.2, 0]} s={0.27} />
    <Actor who="mama" outfit="cardigan" f={f} pos={MOM} mood={['triste', 'llanto', 0.35 + 0.3 * t2]} lid={0.8} tears={ramp(f, el, el + 30)} talk={f >= q ? amp(g + f) * 0.6 : 0} head={[0.1 - t2 * 0.08, Math.sin(f * 0.05) * 0.07 + (f > te ? Math.sin(f * 0.16) * 0.06 : 0), 0.08]} gaze={[Math.sin(f * 0.07) * 0.12, f > q && f < q + 40 ? -0.3 : 0]} handL={[0.045, 1.08, 0.17]} handR={[-0.045, 1.06, 0.18]} lean={[0.05, 0, 0]} /></Stage><Vignette a={0.75} /></>);
};

const S7: React.FC<SV> = ({ f }) => {
  const up = at(7, 'arriba') - 4, ig = at(7, 'Es'), sp = at(7, 'apareció');
  const rise = ramp(f, up, up + 26), late = ramp(f, ig, ig + 70); const moving = rise > 0 && rise < 1 ? 1 : 0;
  let cam = dolly(dolly({ p: [0, 1.42, 0.42], l: [0, 1.42, -0.7], fov: 31 }, { p: [0, 1.5, 0.72], l: [0, 1.73, -0.72], fov: 40 }, rise), { p: [0, 1.52, 0.52], l: [0, 1.7, -0.72], fov: 40 }, late);
  cam = hand(cam, f * (moving ? 9 : 1), moving ? 0.018 : 0.006 + 0.006 * late); cam = shake(cam, f, ig, 0.085, 30);
  const dim = mix(1, 0.3, ramp(f, up, sp + 20)); const flick = f > sp && f < ig ? (Math.sin(f * 2.3) > 0.2 ? 1 : 0.35) : 1; const red = f >= ig ? 1 : 0;
  return (<><Stage cam={cam} env={0.09 * dim} bg="#070504"><Dining lift={0.6} lamp={0.7 * dim * flick} sway={f > ig ? Math.sin((f - ig) * 0.2) * 0.05 * Math.exp(-(f - ig) / 60) : 0} /><Key p={[0.1, 2.05, 0.1]} to={[0, 0.7, -0.05]} i={7 * dim * flick} c="#ffc27c" a={1.1} pen={1} /><pointLight position={[-1.7, 1.7, 0.6]} color="#4d6fb5" intensity={1.8} />
    <pointLight position={[0, 1.75, 0.1]} color="#ff1010" intensity={red * (1.4 + 0.3 * Math.sin(f * 0.3))} />
    <Actor who="mama" outfit="cardigan" f={f} pos={MOM} mood={['llanto', 'miedo', ramp(f, ig, ig + 8)]} tears={1} head={[0.04, 0, 0.06]} handL={[0.045, 1.08, 0.17]} handR={[-0.045, 1.06, 0.18]} lean={[0.05, 0, 0]} />
    <Lie red lines={['“ES LA PRIMERA', 'VEZ QUE LO', 'INTENTO”']} p={[0, 2.06, -0.72]} f={f} on={ig} cam={cam} force={1.35 + 0.25 * Math.sin(f * 0.3)} />
    {red > 0 && Array.from({ length: 34 }).map((_, i) => { const t = ((f - ig) * 0.011 * (0.5 + rnd(i)) + rnd(i + 7) * 0.4) % 1; return <mesh key={i} position={[(rnd(i) - 0.5) * 1.3, 1.85 + t * 0.8, -0.6 + (rnd(i + 3) - 0.5) * 0.5]} scale={0.004 + rnd(i) * 0.005}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#ff5038" transparent opacity={(1 - t) * 0.9} toneMapped={false} /></mesh>; })}</Stage>
    <Vignette a={0.8} />{red > 0 && <Vignette a={0.35 + 0.1 * Math.sin(f * 0.3)} c="150,0,8" r={55} />}<Flash f={f} at={ig} c="#ff2a1a" a={0.85} len={10} /></>);
};

const Living: React.FC<{ door?: boolean }> = ({ door }) => (
  <group>
    <Room wall={wallpaper('#a08a6c', '#a99375', [4, 3])} floor={wood('#7a4e2e', [2.4, 2.4])} back={-1.5} skirt="#d9c9ac" right={!door} />
    <Sofa p={[-0.1, 0, -1.02]} c="#3f5f7a" w={2.1} lift={0.17} />
    <group position={[0.35, 1.72, -1.47]} rotation={[0, 0, 0.02]}><Box p={[0, 0, 0]} s={[0.5, 0.68, 0.015]}><Mat c="#efe8da" /></Box><mesh position={[0, 0, 0.009]}><planeGeometry args={[0.49, 0.67]} /><Mat map={calendar()} r={0.8} /></mesh><Cyl p={[0, 0.35, 0.01]} r={0.01} h={0.5} rot={[0, 0, P / 2]}><Mat c="#333" m={0.6} /></Cyl></group>
    <Frame p={[-0.75, 1.75, -1.48]} s={[0.42, 0.32]} c="#8fa88e" />
    <group position={[1.5, 0, -1.1]}><Cyl p={[0, 0.7, 0]} r={0.014} h={1.4}><Mat c="#2b2320" m={0.5} /></Cyl><Cyl p={[0, 1.45, 0]} r={0.11} r2={0.19} h={0.24}><Mat c="#ffe2ad" em="#ffb75e" ei={1.1} ds /></Cyl><Cyl p={[0, 0.015, 0]} r={0.13} h={0.03}><Mat c="#2b2320" /></Cyl></group>
  </group>
);
const Bracelet: React.FC<{ n: number; p: V3; rot: V3 }> = ({ n, p, rot }) => (
  <group position={p} rotation={rot} scale={1.42}><mesh><cylinderGeometry args={[0.047, 0.047, 0.026, 40, 1, true]} /><meshStandardMaterial map={bracelet(n)} roughness={0.35} emissive="#dfeeff" emissiveMap={bracelet(n)} emissiveIntensity={0.35} /></mesh><mesh scale={[0.985, 1, 0.985]}><cylinderGeometry args={[0.047, 0.047, 0.026, 40, 1, true]} /><meshStandardMaterial color="#dfe6ea" roughness={0.5} side={THREE.BackSide} emissive="#9fb4c4" emissiveIntensity={0.2} /></mesh></group>
);
const S8: React.FC<SV> = ({ f }) => {
  const fall = at(8, 'y'), mi = at(8, 'Mientras'), look = at(8, 'miré'), bj = at(8, 'y', 1), nom = at(8, 'con');
  const lamp = <><Key p={[1.5, 2.5, 1.4]} to={[0, 0.8, -0.4]} i={26} c="#ffc890" a={0.75} /><pointLight position={[1.45, 1.4, -0.8]} color="#ffb763" intensity={1.8} /><pointLight position={[-1.8, 1.6, 1]} color="#5f82c8" intensity={2} /></>;
  if (f < mi) {
    const b = ramp(f, at(8, 'empezó'), at(8, 'nariz') + 14), k = ramp(f, fall, mi - 2); const touch = ramp(f, at(8, 'sangrar'), at(8, 'nariz') + 6);
    const cu = f < fall + 2; const cam = hand(cu ? dolly({ p: [0.15, 1.5, 1.6], l: [0, 1.42, 0.2], fov: 32 }, { p: [0, 1.46, 1.32], l: [0, 1.42, 0.2], fov: 31 }, ramp(f, 0, fall)) : { p: [0.7, 1.15, 2.7], l: [0, mix(1.05, 0.75, k), 0.2], fov: 40, roll: k * 0.12 }, f * 1.4, 0.014);
    return (<><Stage cam={cam} env={0.24} bg="#1a130e"><Living />{lamp}
      <Actor who="hijo" outfit="sudadera" band f={f} pos={[0, 0, 0.2]} blood={b} mood={['shock', 'miedo', touch]} hip={[Math.sin(f * 0.8) * 0.012 * (1 + k), mix(0.74, 0.4, k), -k * 0.05]} lean={[0.05 + k * 0.28, 0, k * 0.16]} head={[0.06 + k * 0.22, 0, k * 0.2 + Math.sin(f * 0.21) * 0.04]} lid={mix(1.25, 0.5, k)} gaze={[0, cu ? -0.35 * touch : 0.1]} handR={cu ? mix3([-0.22, 0.85, 0.2], [-0.11, 1.235, 0.36], touch) : [-0.3, 0.55, 0.3]} handL={cu ? undefined : [0.36, 0.7, 0.24]} footL={[0.12, 0.075, k * 0.1]} footR={[-0.13, 0.075, -k * 0.3]} /></Stage>
      <Vignette a={0.5 + k * 0.2} /><Vignette a={0.35 * b} c="140,0,8" r={55} /></>);
  }
  if (f < bj - 2) {
    const t = ramp(f, mi, look + 4), z = ramp(f, look, at(8, 'pared') + 14), d = ramp(f, bj - 26, bj + 2);
    let cam = dolly(dolly({ p: [0, 1.5, 1.3], l: [0, 1.35, -1.4], fov: 46, roll: 0 }, { p: [0.12, 1.12, 1.1], l: [0.3, 1.6, -1.45], fov: 42, roll: 0.42 }, t), { p: [0.24, 1.1, 0.35], l: [0.35, 1.68, -1.45], fov: 30, roll: 0.2 }, z);
    cam = dolly(cam, { p: [0.15, 0.25, 0.7], l: [0, 0.3, -1.2], fov: 44, roll: 0.7 }, d * d);
    cam = hand(cam, f * 1.6, 0.02);
    const dbl = 6 * (1 - ramp(f, look, at(8, 'pared') + 8)) + 8 * d * d;
    return (<><Stage wide={1} cam={cam} env={0.26} bg="#1a130e" blur={dbl}><Living />{lamp}</Stage><Vignette a={0.8} r={35} /><Vignette a={0.25} c="140,0,8" r={50} /></>);
  }
  const pan = ramp(f, bj + 8, at(8, 'seis') + 4), cl = ramp(f, nom - 14, nom + 12), land = bj;
  let cam = dolly(dolly({ p: [-0.5, 0.07, 0.1], l: [-0.32, 0.1, -0.8], fov: 50, roll: 0.2 }, { p: [0.0, 0.17, 0.2], l: [0, 0.0, -0.78], fov: 58, roll: 0.05 }, pan), { p: [0.15, 0.13, -0.2], l: [0.17, -0.005, -0.68], fov: 37, roll: 0.03 }, cl);
  cam = shake(hand(cam, f, 0.004), f, land, 0.05, 16);
  const B: [number, V3, V3][] = [[1, [-0.18, 0.02, -0.97], [0, -0.6, 0]], [2, [0.01, 0.02, -0.92], [0, -0.95, 0]], [3, [0.19, 0.02, -0.98], [0, -0.7, 0]], [4, [-0.17, 0.02, -0.69], [0, -0.65, 0]], [5, [0.0, 0.02, -0.63], [0, -0.9, 0]], [6, [0.17, 0.02, -0.7], [0, -0.785, 0]]];
  return (<><Stage wide={1} cam={cam} env={0.14} bg="#0a0806" blur={mix(7, 0, ramp(f, bj, bj + 14))}><Living /><Key p={[0.4, 0.9, 1.6]} to={[-0.1, 0, -0.75]} i={9} c="#cfe2ff" a={0.7} pen={1} /><pointLight position={[-0.3, 0.14, -0.45]} color="#d6e8ff" intensity={0.2} /><pointLight position={[0.3, 0.16, -0.55]} color="#d6e8ff" intensity={0.05 + 0.06 * cl} />
    {B.map(([n, p, r]) => <Bracelet key={n} n={n} p={p} rot={r} />)}<Dust f={f} at={[0, 0.2, -0.3]} box={[1.6, 0.35, 0.8]} n={30} c="#dfeaff" o={0.45} /></Stage><Vignette a={0.85} r={30} /></>);
};

const S9: React.FC<SV> = ({ f, g, dur }) => {
  const q = at(9, 'Doctor'), pr = at(9, 'Prepara'), end = at(9, 'ocho');
  const cam = hand(dolly({ p: [-0.15, 0.2, 1.9], l: [0.1, 0.98, -0.9], fov: 38, roll: 0.24 }, { p: [-0.12, 0.18, 1.7], l: [0.12, 1.12, -0.9], fov: 33, roll: 0.16 }, ramp(f, 0, end)), f, 0.012);
  const close = 0.35 * ramp(f, 0, q) + 0.25 * ramp(f, q, pr) + 0.4 * ramp(f, pr + 6, dur - 12); const blinkA = f > q - 26 && f < q - 14 ? 1 - Math.abs(f - q + 20) / 6 : 0;
  const R = mix(88, -14, close); const turn = ramp(f, pr - 8, pr + 6);
  return (<><Stage cam={cam} env={0.03} bg="#030406" blur={mix(5, 11, close)}><Room wall={wallpaper('#57493a', '#5e5040')} floor={wood('#4a2e1c', [2, 2])} back={-1.9} floorR={0.35} />
    <Box p={[0.1, 1.15, -1.88]} s={[1.05, 2.3, 0.04]}><meshBasicMaterial color="#a9c4e8" /></Box><Box p={[0.1, 1.15, -1.85]} s={[0.02, 2.3, 0.02]}><Mat c="#111" /></Box>
    <Key p={[0.3, 2.4, -1.75]} to={[0, 0, 0.8]} i={20} c="#9dbcf0" a={0.8} /><pointLight position={[0.36, 1.5, -0.72]} color="#9fd0ff" intensity={0.35} />
    <Actor who="mama" outfit="cardigan" f={f} pos={[0.12, 0, -0.95]} rot={mix(-0.55, 0.1, turn)} mood="llanto" tears={1} talk={f >= q ? amp(g + f) * 0.7 : 0} lean={[0.06 + Math.sin(f * 0.4) * 0.012, 0, 0]} head={[0.18 - turn * 0.02, 0, 0.14]} handL={[0.25, 1.36, 0.06]} handR={[-0.06, 1.12, 0.19]} itemL={<group rotation={[0, -1.2, 0]}><Phone /></group>} /></Stage>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 48% at 52% 42%, rgba(0,0,0,0) ${Math.max(0, R - 30)}%, rgba(0,0,0,${R < 0 ? 1 : 0.8}) ${Math.max(0.5, R)}%, #000 ${Math.max(1, R + 28)}%)` }} /><AbsoluteFill style={{ backgroundColor: '#000', opacity: Math.max(blinkA, ramp(f, dur - 26, dur - 8), 1 - ramp(f, 0, 10)) }} /></>);
};

const S10: React.FC<SV> = ({ f, dur }) => {
  const a = at(10, 'aceptarias'), t = ramp(f, a - 2, a + 14); const n = Math.sin(clamp01((f - 6) / 110) * P) * (0.75 + 0.25 * Math.sin(f * 0.9) * Math.sin(f * 0.37));
  return (<AbsoluteFill style={{ background: 'radial-gradient(ellipse 90% 60% at 50% 42%, #11141b, #040507 75%)' }}>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: -190 }}><div style={{ fontFamily: 'MontserratX', fontWeight: 900, fontSize: 760, letterSpacing: -30, color: '#ff2a22', opacity: 0.2 * n, filter: `blur(${mix(3, 34, f / dur)}px)`, transform: `scale(${1 + f * 0.0011})` }}>08</div></AbsoluteFill>
    {Array.from({ length: 22 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: rnd(i) * 1080, top: ((rnd(i + 4) * 1920 - f * (0.3 + rnd(i)) * 0.8) + 1920) % 1920, width: 3 + rnd(i) * 4, height: 3 + rnd(i) * 4, borderRadius: 9, background: '#cdd8ea', opacity: 0.18 }} />)}
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: -190 }}><div style={{ fontFamily: 'MontserratX', fontWeight: 900, fontSize: 128, lineHeight: 1.08, textAlign: 'center', color: '#f6f3ec', letterSpacing: -3, opacity: t, transform: `translateY(${(1 - t) * 26}px) scale(${1 + f * 0.0003})`, textShadow: '0 8px 40px rgba(0,0,0,.7)' }}>¿Aceptarías<br />volver así?</div></AbsoluteFill>
    <AbsoluteFill style={{ backgroundColor: '#000', opacity: Math.max(1 - ramp(f, 0, 8), ramp(f, dur - 12, dur - 1)) }} /></AbsoluteFill>);
};
export const SCENE_VIEWS: React.FC<SV>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];
