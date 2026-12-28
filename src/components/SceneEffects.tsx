import React, { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Easing } from 'remotion';
import { COLORS, SCENES, clampProgress } from '../config/timeline';

interface SceneEffectsProps {
  frame: number;
  heatFactor: number;
}

// Reusable 3D Arrow pointing along +Y by default (rotate z by Math.PI to point -Y)
const Arrow3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color: string;
  opacity?: number;
  emissiveIntensity?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  color,
  opacity = 1,
  emissiveIntensity = 1.6,
}) => {
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Shaft */}
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.23, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={Math.min(1.1, emissiveIntensity * 0.55)}
          toneMapped={false}
          transparent={opacity < 1}
          opacity={opacity}
          roughness={0.25}
        />
      </mesh>
      {/* Head cone */}
      <mesh position={[0, 0.085, 0]}>
        <coneGeometry args={[0.082, 0.17, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={Math.min(1.1, emissiveIntensity * 0.55)}
          toneMapped={false}
          transparent={opacity < 1}
          opacity={opacity}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
};

export const SceneEffects: React.FC<SceneEffectsProps> = ({ frame, heatFactor }) => {
  // =========================================================================
  // SCENE 1 [0 - 180]: RED NOISE WAVES (UNDER BED -> BEDROOM DOOR)
  // =========================================================================
  const noiseAlpha =
    frame < SCENES.s2Descent.start + 15
      ? 1 - clampProgress(frame, SCENES.s2Descent.start - 15, SCENES.s2Descent.start + 10)
      : 0;

  const noiseStart = useMemo(() => new THREE.Vector3(-1.55, 0.34, -0.22), []);
  const noiseEnd = useMemo(() => new THREE.Vector3(1.88, 0.98, -2.1), []);
  const noiseQuaternion = useMemo(() => {
    const dir = noiseEnd.clone().sub(noiseStart).normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return q;
  }, [noiseStart, noiseEnd]);

  // =========================================================================
  // SCENE 3 [420 - 690]: HEAT ARROWS & PARTICLES RISING AND BOUNCING AT CEILING
  // =========================================================================
  const heatParticlesAlpha =
    frame >= SCENES.s3Heat.start - 10 && frame <= SCENES.s4Ventilation.start + 55
      ? clampProgress(frame, SCENES.s3Heat.start, SCENES.s3Heat.start + 35) *
        (1 - clampProgress(frame, SCENES.s4Ventilation.start + 10, SCENES.s4Ventilation.start + 55))
      : 0;

  const heatSeeds = useMemo(
    () => [
      { x0: -0.95, z0: -0.35, dir: -1, offset: 0.0, speed: 0.012 },
      { x0: -0.35, z0: 0.25, dir: -1, offset: 0.14, speed: 0.013 },
      { x0: 0.2, z0: -0.1, dir: 1, offset: 0.28, speed: 0.0115 },
      { x0: 0.72, z0: 0.15, dir: 1, offset: 0.42, speed: 0.0125 },
      { x0: 1.05, z0: -0.2, dir: 1, offset: 0.56, speed: 0.013 },
      { x0: -0.65, z0: 0.55, dir: -1, offset: 0.7, speed: 0.011 },
      { x0: 0.45, z0: -0.55, dir: 1, offset: 0.84, speed: 0.0122 },
      { x0: 0.0, z0: 0.4, dir: -1, offset: 0.07, speed: 0.0118 },
      { x0: 0.9, z0: 0.35, dir: 1, offset: 0.35, speed: 0.0128 },
      { x0: -0.15, z0: -0.45, dir: -1, offset: 0.63, speed: 0.012 },
    ],
    []
  );

  // =========================================================================
  // SCENE 4 [690 - 960] -> SCENE 7: TWO VERTICAL VENTILATION TUBES & AIRFLOW
  // =========================================================================
  const ductAppear = clampProgress(
    frame,
    SCENES.s4Ventilation.start,
    SCENES.s4Ventilation.start + 52,
    Easing.out(Easing.back(1.1))
  );
  const airflowActive = frame >= SCENES.s4Ventilation.start + 30;
  // Strong airflow in Scene 4, gentler ambient airflow in Scenes 5-7 so it doesn't distract from Wi-Fi / Ethernet
  const airflowBoost =
    frame < SCENES.s5WifiBlocked.start
      ? clampProgress(frame, SCENES.s4Ventilation.start + 30, SCENES.s4Ventilation.start + 60)
      : 0.48;

  // =========================================================================
  // SCENE 5 [960 - 1230]: WI-FI WAVES CHOCAN Y REBOTAN CONTRA LA LOSA
  // =========================================================================
  const wifiAlpha =
    frame >= SCENES.s5WifiBlocked.start && frame <= SCENES.s6Ethernet.start + 12
      ? clampProgress(frame, SCENES.s5WifiBlocked.start, SCENES.s5WifiBlocked.start + 22) *
        (1 - clampProgress(frame, SCENES.s6Ethernet.start - 10, SCENES.s6Ethernet.start + 12))
      : 0;

  // =========================================================================
  // SCENE 6 [1230 - 1470] -> SCENE 7: CYAN ETHERNET CABLE THROUGH LEFT VENT PIPE
  // =========================================================================
  const ethernetCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.1, 0.71, -1.8), // Router back port
        new THREE.Vector3(-1.25, 0.71, -1.78), // Along back wall
        new THREE.Vector3(-2.15, 0.65, -1.68), // Entering left vent pipe collar
        new THREE.Vector3(-2.25, 0.25, -1.65), // Inside left vent pipe
        new THREE.Vector3(-2.25, -1.2, -1.65), // Descending inside pipe
        new THREE.Vector3(-2.25, -2.6, -1.65), // Lower inside pipe
        new THREE.Vector3(-2.25, -3.28, -1.65), // Bottom elbow of left pipe
        new THREE.Vector3(-1.75, -3.46, -1.48), // Exiting vent into bunker
        new THREE.Vector3(-0.55, -3.48, -1.05), // Along bunker floor/back
        new THREE.Vector3(0.55, -3.32, -0.45), // Rising behind gaming desk
        new THREE.Vector3(1.02, -3.04, -0.08), // Plugged into back of Gaming PC Tower
      ],
      false,
      'catmullrom',
      0.22
    );
  }, []);

  const ethernetGeo = useMemo(() => {
    return new THREE.TubeGeometry(ethernetCurve, 160, 0.046, 12, false);
  }, [ethernetCurve]);

  const cableProgress = clampProgress(
    frame,
    SCENES.s6Ethernet.start + 15,
    SCENES.s6Ethernet.start + 135,
    Easing.inOut(Easing.cubic)
  );

  useLayoutEffect(() => {
    if (!ethernetGeo.index) return;
    const totalCount = ethernetGeo.index.count;
    // Align drawCount to multiples of 3 (complete triangles)
    const drawCount = Math.floor((totalCount * cableProgress) / 3) * 3;
    ethernetGeo.setDrawRange(0, drawCount);
  }, [ethernetGeo, cableProgress]);

  const cableTipPos = useMemo(() => {
    if (cableProgress <= 0.001) return null;
    const p = ethernetCurve.getPointAt(Math.min(1, cableProgress));
    return [p.x, p.y, p.z] as [number, number, number];
  }, [ethernetCurve, cableProgress]);

  const isCableConnected = cableProgress >= 0.99;

  return (
    <group>
      {/* ===================== 1. NOISE WAVES (SCENE 1) ===================== */}
      {noiseAlpha > 0.01 && (
        <group name="scene1-noise-waves">
          {/* Concentric floor rings pulsing under the bed */}
          {[0, 1, 2, 3, 4].map((idx) => {
            const t = ((frame * 0.022 + idx * 0.2) % 1);
            const r = 0.22 + t * 1.45;
            const op = (1 - t) * 0.9 * noiseAlpha;
            return (
              <mesh
                key={`floor-ring-${idx}`}
                position={[-1.58, 0.06, -0.22]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <torusGeometry args={[r, 0.032, 12, 36]} />
                <meshBasicMaterial
                  color={COLORS.problem}
                  toneMapped={false}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}

          {/* Traveling directional acoustic rings from under bed -> door */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const t = ((frame * 0.018 + idx / 6) % 1);
            const pos = noiseStart.clone().lerp(noiseEnd, t);
            const radius = 0.16 + t * 0.62;
            const fade = Math.sin(t * Math.PI) * noiseAlpha;
            return (
              <mesh
                key={`travel-ring-${idx}`}
                position={[pos.x, pos.y, pos.z]}
                quaternion={noiseQuaternion}
              >
                <torusGeometry args={[radius, 0.03, 12, 32]} />
                <meshBasicMaterial
                  color={COLORS.problem}
                  toneMapped={false}
                  transparent
                  opacity={fade * 0.95}
                />
              </mesh>
            );
          })}

          {/* Door impact vibration arcs */}
          {[0, 1, 2].map((idx) => {
            const t = ((frame * 0.028 + idx * 0.33) % 1);
            const radius = 0.28 + t * 0.92;
            const op = (1 - t) * 0.78 * noiseAlpha;
            return (
              <mesh key={`door-wave-${idx}`} position={[1.9, 1.05, -2.08]}>
                <torusGeometry args={[radius, 0.028, 10, 32]} />
                <meshBasicMaterial
                  color={COLORS.problem}
                  toneMapped={false}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ===================== 3. TRAPPED HEAT ARROWS & PARTICLES (SCENE 3) ===================== */}
      {heatParticlesAlpha > 0.01 && (
        <group name="scene3-trapped-heat">
          {/* Warm glowing heat trap blanket right under the closed bunker ceiling */}
          <mesh position={[0, -0.66, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[5.1, 3.8]} />
            <meshBasicMaterial
              color={COLORS.problem}
              transparent
              opacity={0.22 * heatFactor * heatParticlesAlpha}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Rising & ceiling-bouncing 3D thermal arrows */}
          {heatSeeds.map((seed, idx) => {
            const t = ((frame - SCENES.s3Heat.start) * seed.speed + seed.offset + 10) % 1;
            let px = seed.x0;
            let py = -3.05;
            let rotZ = 0;

            if (t < 0.54) {
              // Phase 1: Rising toward closed ceiling
              const u = t / 0.54;
              py = -3.05 + u * 2.2; // -3.05 -> -0.85
              px = seed.x0 + Math.sin(u * Math.PI * 2 + idx) * 0.12;
              rotZ = 0;
            } else if (t < 0.68) {
              // Phase 2: Hitting ceiling and deflecting sideways
              const u = (t - 0.54) / 0.14;
              py = -0.85 - Math.sin(u * Math.PI) * 0.06;
              px = seed.x0 + seed.dir * u * 0.55;
              rotZ = -seed.dir * u * Math.PI;
            } else {
              // Phase 3: Rebounding back down into the sealed bunker
              const u = (t - 0.68) / 0.32;
              py = -0.88 - u * 1.45;
              px = seed.x0 + seed.dir * (0.55 + u * 0.35);
              rotZ = -seed.dir * Math.PI;
            }

            const fade = Math.min(1, t * 5) * Math.min(1, (1 - t) * 4) * heatParticlesAlpha;
            return (
              <Arrow3D
                key={`heat-arrow-${idx}`}
                position={[px, py, seed.z0]}
                rotation={[0, 0, rotZ]}
                scale={0.95}
                color={COLORS.problem}
                opacity={fade * 0.92}
                emissiveIntensity={1.6 + heatFactor * 1.2}
              />
            );
          })}

          {/* Buoyant glowing heat spheres bouncing off ceiling */}
          {Array.from({ length: 18 }).map((_, idx) => {
            const angle = idx * 1.73;
            const t = ((frame * 0.015 + idx * 0.19) % 1);
            const rise = t < 0.58 ? t / 0.58 : 1 - (t - 0.58) / 0.42 * 0.65;
            const px = Math.sin(angle) * 1.65 + (t > 0.58 ? Math.sign(Math.sin(angle)) * (t - 0.58) * 0.9 : 0);
            const py = -3.15 + rise * 2.32;
            const pz = Math.cos(angle * 1.3) * 0.95;
            const fade = Math.sin(t * Math.PI) * heatParticlesAlpha;
            return (
              <mesh key={`heat-dot-${idx}`} position={[px, py, pz]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshBasicMaterial
                  color={COLORS.problem}
                  toneMapped={false}
                  transparent
                  opacity={fade * 0.9}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ===================== 4. VERTICAL VENTILATION TUBES & AIRFLOW (SCENES 4-7) ===================== */}
      {ductAppear > 0.01 && (
        <group name="scene4-ventilation-system">
          {/* ---- LEFT TUBE: COLD AIR INTAKE (CYAN #00E5FF) at x = -2.25, z = -1.65 ---- */}
          <group
            position={[-2.25, -3.35, -1.65]}
            scale={[1, ductAppear, 1]}
          >
            {/* Translucent main vertical duct (height = 6.75 -> y local 0..6.75 => world -3.35..+3.40) */}
            <mesh position={[0, 3.375, 0]}>
              <cylinderGeometry args={[0.21, 0.21, 6.75, 24, 1, true]} />
              <meshStandardMaterial
                color="#94A3B8"
                roughness={0.25}
                metalness={0.2}
                transparent
                opacity={0.28}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Structural flange collar rings */}
            {[0.15, 1.45, 2.75, 3.42, 4.9, 6.55].map((cy, idx) => (
              <mesh key={`l-ring-${idx}`} position={[0, cy, 0]}>
                <cylinderGeometry args={[0.245, 0.245, 0.09, 24]} />
                <meshStandardMaterial color={COLORS.structMid} roughness={0.5} metalness={0.45} />
              </mesh>
            ))}
            {/* Top intake rain hood cap */}
            <mesh position={[0, 6.84, 0]}>
              <coneGeometry args={[0.36, 0.22, 24]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.55} metalness={0.4} />
            </mesh>
            {/* Cyan intake glowing status collar */}
            <mesh position={[0, 6.66, 0]}>
              <torusGeometry args={[0.22, 0.026, 10, 24]} />
              <meshBasicMaterial color={COLORS.solution} toneMapped={false} />
            </mesh>
            {/* Bottom intake diffuser elbow opening into bunker */}
            <mesh position={[0.18, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.19, 0.19, 0.36, 20]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.55} metalness={0.4} />
            </mesh>
            <mesh position={[0.37, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.18, 0.026, 10, 24]} />
              <meshBasicMaterial color={COLORS.solution} toneMapped={false} />
            </mesh>
          </group>

          {/* ---- RIGHT TUBE: HOT AIR EXHAUST (RED #FF4D4D) at x = +2.25, z = -1.65 ---- */}
          <group
            position={[2.25, -1.05, -1.65]}
            scale={[1, ductAppear, 1]}
          >
            {/* Translucent main vertical exhaust duct (height = 4.45 -> world -1.05..+3.40) */}
            <mesh position={[0, 2.225, 0]}>
              <cylinderGeometry args={[0.21, 0.21, 4.45, 24, 1, true]} />
              <meshStandardMaterial
                color="#94A3B8"
                roughness={0.25}
                metalness={0.2}
                transparent
                opacity={0.28}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Structural flange collar rings */}
            {[0.18, 0.52, 1.15, 2.6, 4.25].map((cy, idx) => (
              <mesh key={`r-ring-${idx}`} position={[0, cy, 0]}>
                <cylinderGeometry args={[0.245, 0.245, 0.09, 24]} />
                <meshStandardMaterial color={COLORS.structMid} roughness={0.5} metalness={0.45} />
              </mesh>
            ))}
            {/* Bottom flared exhaust collection bell at bunker ceiling */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.21, 0.36, 0.26, 24]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.55} metalness={0.4} />
            </mesh>
            <mesh position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.35, 0.026, 10, 24]} />
              <meshBasicMaterial color={COLORS.problem} toneMapped={false} />
            </mesh>
            {/* Top exhaust cap */}
            <mesh position={[0, 4.54, 0]}>
              <coneGeometry args={[0.36, 0.22, 24]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.55} metalness={0.4} />
            </mesh>
            <mesh position={[0, 4.36, 0]}>
              <torusGeometry args={[0.22, 0.026, 10, 24]} />
              <meshBasicMaterial color={COLORS.problem} toneMapped={false} />
            </mesh>
          </group>

          {/* ---- ANIMATED AIRFLOW ARROWS & PARTICLES INSIDE TUBES ---- */}
          {airflowActive && (
            <group name="ventilation-airflow">
              {/* Cyan Cold Air Arrows flowing DOWN the left tube */}
              {Array.from({ length: 9 }).map((_, idx) => {
                const t = ((frame * 0.024 + idx / 9) % 1);
                const py = 3.2 - t * 6.45;
                const fade = Math.sin(t * Math.PI) * airflowBoost;
                return (
                  <Arrow3D
                    key={`cold-down-${idx}`}
                    position={[-2.25, py, -1.65]}
                    rotation={[0, 0, Math.PI]} // pointing DOWN
                    scale={0.82}
                    color={COLORS.solution}
                    opacity={fade * 0.95}
                    emissiveIntensity={2.0}
                  />
                );
              })}

              {/* Cyan Cold Air sweeping into the bunker floor toward the gaming setup */}
              {Array.from({ length: 5 }).map((_, idx) => {
                const t = ((frame * 0.022 + idx / 5) % 1);
                const px = -1.8 + t * 2.25;
                const py = -3.32 + Math.sin(t * Math.PI) * 0.35;
                const pz = -1.55 + t * 1.35;
                const fade = Math.sin(t * Math.PI) * airflowBoost;
                return (
                  <Arrow3D
                    key={`cold-sweep-${idx}`}
                    position={[px, py, pz]}
                    rotation={[0, 0, -Math.PI / 2]} // pointing RIGHT (+X)
                    scale={0.78}
                    color={COLORS.solution}
                    opacity={fade * 0.85}
                    emissiveIntensity={1.9}
                  />
                );
              })}

              {/* Red Hot Air Arrows rising UP the right tube and exiting surface */}
              {Array.from({ length: 8 }).map((_, idx) => {
                const t = ((frame * 0.024 + idx / 8) % 1);
                const py = -1.1 + t * 5.0; // rises past top cap to +3.9
                const fade = Math.sin(t * Math.PI) * airflowBoost;
                return (
                  <Arrow3D
                    key={`hot-up-${idx}`}
                    position={[2.25, py, -1.65]}
                    rotation={[0, 0, 0]} // pointing UP
                    scale={0.82}
                    color={COLORS.problem}
                    opacity={fade * 0.95}
                    emissiveIntensity={2.0}
                  />
                );
              })}

              {/* Hot air drawn across bunker ceiling into right exhaust bell */}
              {Array.from({ length: 4 }).map((_, idx) => {
                const t = ((frame * 0.02 + idx / 4) % 1);
                const px = 0.25 + t * 1.95;
                const py = -1.15 + t * 0.15;
                const pz = -0.55 - t * 1.05;
                const fade = Math.sin(t * Math.PI) * airflowBoost;
                return (
                  <Arrow3D
                    key={`hot-draw-${idx}`}
                    position={[px, py, pz]}
                    rotation={[0, 0, -Math.PI / 2.4]}
                    scale={0.74}
                    color={COLORS.problem}
                    opacity={fade * 0.8}
                    emissiveIntensity={1.8}
                  />
                );
              })}
            </group>
          )}
        </group>
      )}

      {/* ===================== 5. WI-FI WAVES BLOCKED BY CONCRETE SLAB (SCENE 5) ===================== */}
      {wifiAlpha > 0.01 && (
        <group name="scene5-wifi-blocked">
          {[0, 1, 2, 3, 4].map((idx) => {
            const t = ((frame - SCENES.s5WifiBlocked.start) * 0.026 + idx * 0.2) % 1;
            const isDescending = t < 0.5;
            const u = isDescending ? t / 0.5 : (t - 0.5) / 0.5;

            // Wave travels from router y=0.92 down to concrete slab y=0.04, then bounces back up!
            const py = isDescending ? 0.92 - u * 0.88 : 0.04 + u * 1.15;
            const radius = isDescending ? 0.18 + u * 0.68 : 0.86 + u * 0.45;
            const op = isDescending
              ? (0.4 + u * 0.6) * wifiAlpha
              : (1 - u) * 0.88 * wifiAlpha;

            return (
              <mesh
                key={`wifi-wave-${idx}`}
                position={[-0.1, py, -1.75 + (isDescending ? u * 0.4 : 0.4 - u * 0.25)]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <torusGeometry args={[radius, 0.036, 12, 36]} />
                <meshBasicMaterial
                  color={COLORS.problem}
                  toneMapped={false}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}

          {/* Concrete slab surface impact reflection rings */}
          {[0, 1, 2].map((idx) => {
            const t = ((frame - SCENES.s5WifiBlocked.start) * 0.03 + idx * 0.33) % 1;
            const r = 0.25 + t * 1.35;
            const op = (1 - t) * 0.92 * wifiAlpha;
            return (
              <mesh
                key={`slab-impact-${idx}`}
                position={[-0.1, 0.035, -1.35]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[r - 0.07, r, 36]} />
                <meshBasicMaterial
                  color={COLORS.problem}
                  toneMapped={false}
                  transparent
                  opacity={op}
                  side={THREE.DoubleSide}
                />
              </mesh>
            );
          })}

          {/* Blocked signal "X" indicator inside bunker above PC */}
          <group position={[1.02, -2.1, 0.22]}>
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.5, 0.09, 0.05]} />
              <meshBasicMaterial
                color={COLORS.problem}
                toneMapped={false}
                transparent
                opacity={wifiAlpha * (0.75 + 0.25 * Math.sin(frame * 0.35))}
              />
            </mesh>
            <mesh rotation={[0, 0, -Math.PI / 4]}>
              <boxGeometry args={[0.5, 0.09, 0.05]} />
              <meshBasicMaterial
                color={COLORS.problem}
                toneMapped={false}
                transparent
                opacity={wifiAlpha * (0.75 + 0.25 * Math.sin(frame * 0.35))}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* ===================== 6. GLOWING CYAN ETHERNET CABLE (SCENES 6-7) ===================== */}
      {cableProgress > 0.005 && (
        <group name="scene6-ethernet-cable">
          {/* Progressive Glowing Cyan Tube along 3D Catmull-Rom path */}
          <mesh geometry={ethernetGeo}>
            <meshBasicMaterial
              color={COLORS.solution}
              toneMapped={false}
            />
          </mesh>

          {/* Leading bright cyan connector orb while cable is traveling */}
          {cableTipPos && !isCableConnected && (
            <group position={cableTipPos}>
              <mesh>
                <sphereGeometry args={[0.12, 16, 16]} />
                <meshBasicMaterial color="#E0FBFF" toneMapped={false} />
              </mesh>
              <pointLight color={COLORS.solution} intensity={3.2} distance={3.5} />
            </group>
          )}

          {/* Continuous high-speed data pulses streaming once connected */}
          {isCableConnected &&
            Array.from({ length: 6 }).map((_, idx) => {
              const u = ((frame * 0.022 + idx / 6) % 1);
              const pt = ethernetCurve.getPointAt(u);
              return (
                <mesh key={`data-pkt-${idx}`} position={[pt.x, pt.y, pt.z]}>
                  <sphereGeometry args={[0.082, 12, 12]} />
                  <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
                </mesh>
              );
            })}

          {/* Connection pulse halo at PC back port when Ethernet links up */}
          {isCableConnected && (
            <group position={[1.02, -3.04, -0.04]}>
              <mesh>
                <sphereGeometry args={[0.13, 16, 16]} />
                <meshBasicMaterial color={COLORS.solution} toneMapped={false} />
              </mesh>
              <pointLight color={COLORS.solution} intensity={2.4} distance={3.2} />
            </group>
          )}
        </group>
      )}
    </group>
  );
};
