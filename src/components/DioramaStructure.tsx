import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing } from 'remotion';
import { COLORS, SCENES, clampProgress, smoothRange } from '../config/timeline';

interface DioramaStructureProps {
  frame: number;
  heatFactor: number; // 0 = clean/cool, 1 = overheated red (Scene 3)
}

export const DioramaStructure: React.FC<DioramaStructureProps> = ({
  frame,
  heatFactor,
}) => {
  // Animated horizontal cutaway clipping plane for the front subterranean soil facade.
  // Keeps pixels where normal.dot(p) + constant >= 0 => -y + clipY >= 0 => y <= clipY.
  const clipY = smoothRange(frame, [180, 260], [-0.55, -4.95], Easing.inOut(Easing.cubic));
  const isSlicing = frame > 180 && frame < 262;

  const frontSoilClipPlanes = useMemo(() => {
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), clipY);
    return [plane];
  }, [clipY]);

  // Scene-driven accent states
  const isNoiseScene = frame < SCENES.s2Descent.start;
  const isWifiBlocked =
    frame >= SCENES.s5WifiBlocked.start && frame < SCENES.s6Ethernet.start;
  const isEthernetConnected = frame >= 1365;

  const miniMonitorPulse = isNoiseScene
    ? 0.55 + 0.45 * Math.sin(frame * 0.25)
    : 0.2;

  const routerLedColor = isWifiBlocked
    ? COLORS.problem
    : isEthernetConnected
      ? COLORS.solution
      : '#64748B';
  const routerLedIntensity = isWifiBlocked
    ? 1.1 + 0.7 * Math.sin(frame * 0.4)
    : isEthernetConnected
      ? 1.6
      : 0.4;

  // Bunker perimeter LED shifts from cyan to angry red during heat scene, then back to cyan
  const bunkerAccentColor = useMemo(() => {
    const cool = new THREE.Color(COLORS.solution);
    const hot = new THREE.Color(COLORS.problem);
    return cool.clone().lerp(hot, heatFactor);
  }, [heatFactor]);

  // Concrete slab flash when Wi-Fi bounces in Scene 5
  const slabHighlight = isWifiBlocked
    ? 0.15 + 0.22 * Math.max(0, Math.sin((frame - SCENES.s5WifiBlocked.start) * 0.24))
    : 0;

  // Acoustic foam panel grid positions on bunker back wall
  const acousticPanels = useMemo(() => {
    const items: Array<[number, number]> = [];
    for (let col = -3; col <= 3; col++) {
      for (let row = 0; row < 3; row++) {
        items.push([col * 0.62, -1.55 - row * 0.68]);
      }
    }
    return items;
  }, []);

  // Door frame alert pulse in Scene 1
  const doorPulse = isNoiseScene
    ? 0.35 + 0.45 * Math.max(0, Math.sin(frame * 0.28 - 1.2))
    : 0;

  // Subtle ambient appearance of bunker wall details once cutaway starts
  const cutawayReveal = clampProgress(frame, 185, 255);

  return (
    <group>
      {/* ===================== UPPER BEDROOM ===================== */}
      <group name="upper-bedroom">
        {/* Back wall */}
        <mesh position={[0, 1.5, -2.35]} receiveShadow castShadow>
          <boxGeometry args={[6.4, 3.0, 0.22]} />
          <meshStandardMaterial color={COLORS.structLight} roughness={0.86} metalness={0.05} />
        </mesh>
        {/* Back wall top cutaway cap */}
        <mesh position={[0, 3.01, -2.35]}>
          <boxGeometry args={[6.44, 0.04, 0.24]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.7} />
        </mesh>
        {/* Back wall baseboard */}
        <mesh position={[0, 0.08, -2.23]}>
          <boxGeometry args={[6.18, 0.16, 0.04]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.75} />
        </mesh>

        {/* Left wall */}
        <mesh position={[-3.1, 1.5, -0.05]} receiveShadow castShadow>
          <boxGeometry args={[0.22, 3.0, 4.82]} />
          <meshStandardMaterial color={COLORS.structLight} roughness={0.88} metalness={0.05} />
        </mesh>
        {/* Left wall cutaway front edge & top cap */}
        <mesh position={[-3.1, 3.01, -0.05]}>
          <boxGeometry args={[0.24, 0.04, 4.84]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.7} />
        </mesh>
        <mesh position={[-3.1, 1.5, 2.36]}>
          <boxGeometry args={[0.22, 3.0, 0.03]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.75} />
        </mesh>
        {/* Left wall baseboard */}
        <mesh position={[-2.98, 0.08, 0.02]}>
          <boxGeometry args={[0.04, 0.16, 4.62]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.75} />
        </mesh>

        {/* Bedroom Door (Back Wall, Right Side) */}
        <group position={[1.9, 1.12, -2.22]}>
          {/* Outer frame */}
          <mesh castShadow>
            <boxGeometry args={[1.18, 2.24, 0.09]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.7} />
          </mesh>
          {/* Door leaf */}
          <mesh position={[0, -0.02, 0.02]} castShadow>
            <boxGeometry args={[1.02, 2.12, 0.07]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
          </mesh>
          {/* Upper & lower recessed panels */}
          <mesh position={[0, 0.48, 0.06]}>
            <boxGeometry args={[0.74, 0.72, 0.02]} />
            <meshStandardMaterial color={COLORS.structLight} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.45, 0.06]}>
            <boxGeometry args={[0.74, 0.76, 0.02]} />
            <meshStandardMaterial color={COLORS.structLight} roughness={0.85} />
          </mesh>
          {/* Door handle */}
          <mesh position={[-0.36, -0.05, 0.1]}>
            <boxGeometry args={[0.16, 0.04, 0.06]} />
            <meshStandardMaterial color="#64748B" roughness={0.35} metalness={0.7} />
          </mesh>
          {/* Acoustic leak glow under/around door in Scene 1 */}
          {doorPulse > 0.01 && (
            <mesh position={[0, -1.07, 0.08]}>
              <boxGeometry args={[1.06, 0.06, 0.04]} />
              <meshStandardMaterial
                color={COLORS.problem}
                emissive={COLORS.problem}
                emissiveIntensity={doorPulse * 2.2}
                roughness={0.3}
              />
            </mesh>
          )}
        </group>

        {/* Simple Raised Bed (Left Side) with Mini Monitor Underneath */}
        <group position={[-1.85, 0, -0.75]}>
          {/* 4 Bed Legs (tall 0.56m clearance so mini monitor is clearly visible) */}
          {[
            [-0.86, 0.28, -1.1],
            [0.86, 0.28, -1.1],
            [-0.86, 0.28, 1.1],
            [0.86, 0.28, 1.1],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]} castShadow receiveShadow>
              <boxGeometry args={[0.1, 0.56, 0.1]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.75} />
            </mesh>
          ))}
          {/* Bed Frame */}
          <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.86, 0.14, 2.34]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.72} />
          </mesh>
          {/* Headboard */}
          <mesh position={[0, 1.05, -1.14]} castShadow receiveShadow>
            <boxGeometry args={[1.86, 0.92, 0.1]} />
            <meshStandardMaterial color={COLORS.structDark} roughness={0.8} />
          </mesh>
          {/* Mattress */}
          <mesh position={[0, 0.78, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[1.74, 0.24, 2.16]} />
            <meshStandardMaterial color={COLORS.structLight} roughness={0.92} />
          </mesh>
          {/* Folded Blanket (slightly oversized cleanly over mattress to prevent z-fighting) */}
          <mesh position={[0, 0.87, 0.44]} castShadow receiveShadow>
            <boxGeometry args={[1.82, 0.14, 1.4]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.88} />
          </mesh>
          {/* Two Pillows */}
          <mesh position={[-0.42, 0.98, -0.78]} castShadow>
            <boxGeometry args={[0.7, 0.16, 0.42]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.92} />
          </mesh>
          <mesh position={[0.42, 0.98, -0.78]} castShadow>
            <boxGeometry args={[0.7, 0.16, 0.42]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.92} />
          </mesh>

          {/* Mini Monitor tucked under the bed (Scene 1 focal point) */}
          <group position={[0.25, 0, 0.52]} rotation={[0, 0.35, 0]}>
            {/* Stand base */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.32, 0.04, 0.22]} />
              <meshStandardMaterial color={COLORS.structDark} roughness={0.6} />
            </mesh>
            {/* Stand neck */}
            <mesh position={[0, 0.14, -0.04]}>
              <boxGeometry args={[0.06, 0.22, 0.05]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.5} />
            </mesh>
            {/* Monitor bezel */}
            <mesh position={[0, 0.28, 0.01]} castShadow>
              <boxGeometry args={[0.64, 0.38, 0.05]} />
              <meshStandardMaterial color={COLORS.structDark} roughness={0.45} metalness={0.3} />
            </mesh>
            {/* Glowing mini screen */}
            <mesh position={[0, 0.28, 0.038]}>
              <planeGeometry args={[0.58, 0.32]} />
              <meshStandardMaterial
                color={isNoiseScene ? COLORS.problem : COLORS.solution}
                emissive={isNoiseScene ? COLORS.problem : COLORS.solution}
                emissiveIntensity={miniMonitorPulse * 0.95}
                toneMapped={false}
                roughness={0.2}
              />
            </mesh>
            {/* Tiny keyboard in front of mini monitor */}
            <mesh position={[0, 0.025, 0.24]}>
              <boxGeometry args={[0.38, 0.03, 0.14]} />
              <meshStandardMaterial color={COLORS.structDark} roughness={0.6} />
            </mesh>
          </group>
        </group>

        {/* Wi-Fi Router on slim console table against back wall (Scene 5 & 6) */}
        <group position={[-0.1, 0, -1.92]}>
          {/* Slim modern console table */}
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.06, 0.42]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.75} />
          </mesh>
          <mesh position={[-0.4, 0.31, 0]}>
            <boxGeometry args={[0.05, 0.62, 0.34]} />
            <meshStandardMaterial color={COLORS.structDark} roughness={0.75} />
          </mesh>
          <mesh position={[0.4, 0.31, 0]}>
            <boxGeometry args={[0.05, 0.62, 0.34]} />
            <meshStandardMaterial color={COLORS.structDark} roughness={0.75} />
          </mesh>

          {/* Router body */}
          <mesh position={[0, 0.71, 0]} castShadow>
            <boxGeometry args={[0.48, 0.11, 0.26]} />
            <meshStandardMaterial color={COLORS.structDark} roughness={0.45} metalness={0.25} />
          </mesh>
          {/* Router LED strip */}
          <mesh position={[0, 0.71, 0.132]}>
            <boxGeometry args={[0.34, 0.026, 0.01]} />
            <meshStandardMaterial
              color={routerLedColor}
              emissive={routerLedColor}
              emissiveIntensity={routerLedIntensity}
            />
          </mesh>
          {/* Left & Right Router Antennas */}
          <mesh position={[-0.18, 0.94, -0.05]} rotation={[0, 0, 0.15]}>
            <cylinderGeometry args={[0.014, 0.018, 0.42, 12]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh position={[0.18, 0.94, -0.05]} rotation={[0, 0, -0.15]}>
            <cylinderGeometry args={[0.014, 0.018, 0.42, 12]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.4} metalness={0.4} />
          </mesh>
        </group>
      </group>

      {/* ===================== CONCRETE FLOOR SLAB (WITH TRAPDOOR HOLE) ===================== */}
      {/* Hole bounds: x in [-0.6, 1.4], z in [-0.4, 1.2], y in [-0.6, 0.0] */}
      <group name="concrete-floor-slab">
        {/* Left slab segment */}
        <mesh position={[-1.9, -0.3, -0.05]} receiveShadow castShadow>
          <boxGeometry args={[2.6, 0.6, 4.7]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={slabHighlight * 0.6}
            roughness={0.85}
          />
        </mesh>
        {/* Right slab segment */}
        <mesh position={[2.3, -0.3, -0.05]} receiveShadow castShadow>
          <boxGeometry args={[1.8, 0.6, 4.7]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={slabHighlight * 0.4}
            roughness={0.85}
          />
        </mesh>
        {/* Back-middle slab segment */}
        <mesh position={[0.4, -0.3, -1.4]} receiveShadow castShadow>
          <boxGeometry args={[2.0, 0.6, 2.0]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={slabHighlight}
            roughness={0.85}
          />
        </mesh>
        {/* Front-middle slab segment */}
        <mesh position={[0.4, -0.3, 1.75]} receiveShadow castShadow>
          <boxGeometry args={[2.0, 0.6, 1.1]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={slabHighlight * 0.5}
            roughness={0.85}
          />
        </mesh>

        {/* Concrete slab cutaway detail strip along front edge */}
        <mesh position={[0, -0.3, 2.31]}>
          <boxGeometry args={[6.4, 0.12, 0.03]} />
          <meshStandardMaterial color="#475569" roughness={0.75} metalness={0.2} />
        </mesh>

        {/* Steel hatch rim frame around trapdoor cutout */}
        <mesh position={[0.4, 0.008, -0.43]}>
          <boxGeometry args={[2.12, 0.025, 0.07]} />
          <meshStandardMaterial color="#64748B" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0.4, 0.008, 1.23]}>
          <boxGeometry args={[2.12, 0.025, 0.07]} />
          <meshStandardMaterial color="#64748B" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[-0.63, 0.008, 0.4]}>
          <boxGeometry args={[0.07, 0.025, 1.72]} />
          <meshStandardMaterial color="#64748B" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[1.43, 0.008, 0.4]}>
          <boxGeometry args={[0.07, 0.025, 1.72]} />
          <meshStandardMaterial color="#64748B" roughness={0.45} metalness={0.5} />
        </mesh>
      </group>

      {/* ===================== SUBTERRANEAN EARTH & BUNKER SHELL ===================== */}
      <group name="underground-bunker">
        {/* Outer Earth / Soil Cutaway Block (Left, Right, Back, Bottom) */}
        {/* Left earth mass */}
        <mesh position={[-3.05, -2.7, -0.05]} receiveShadow>
          <boxGeometry args={[0.7, 4.2, 4.72]} />
          <meshStandardMaterial color={COLORS.structDark} roughness={0.95} />
        </mesh>
        {/* Right earth mass */}
        <mesh position={[3.05, -2.7, -0.05]} receiveShadow>
          <boxGeometry args={[0.7, 4.2, 4.72]} />
          <meshStandardMaterial color={COLORS.structDark} roughness={0.95} />
        </mesh>
        {/* Bottom earth foundation */}
        <mesh position={[0, -4.55, -0.05]} receiveShadow>
          <boxGeometry args={[6.8, 0.52, 4.72]} />
          <meshStandardMaterial color={COLORS.soilDeep} roughness={0.96} />
        </mesh>
        {/* Back earth wall */}
        <mesh position={[0, -2.7, -2.35]} receiveShadow>
          <boxGeometry args={[6.8, 4.2, 0.36]} />
          <meshStandardMaterial color={COLORS.soilDeep} roughness={0.95} />
        </mesh>

        {/* Subtle horizontal earth strata stripes on left/right cutaway faces */}
        {[-1.3, -2.35, -3.45].map((yPos, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[-3.05, yPos, 2.32]}>
              <boxGeometry args={[0.68, 0.14, 0.02]} />
              <meshStandardMaterial color={COLORS.soilMid} roughness={0.95} />
            </mesh>
            <mesh position={[3.05, yPos, 2.32]}>
              <boxGeometry args={[0.68, 0.14, 0.02]} />
              <meshStandardMaterial color={COLORS.soilMid} roughness={0.95} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Bunker Inner Reinforced Concrete Lining */}
        {/* Inner back wall */}
        <mesh position={[0, -2.45, -2.1]} receiveShadow>
          <boxGeometry args={[5.42, 3.7, 0.16]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={heatFactor * 0.28}
            roughness={0.85}
          />
        </mesh>
        {/* Inner left wall */}
        <mesh position={[-2.68, -2.45, 0.05]} receiveShadow>
          <boxGeometry args={[0.14, 3.7, 4.42]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={heatFactor * 0.24}
            roughness={0.85}
          />
        </mesh>
        {/* Inner right wall */}
        <mesh position={[2.68, -2.45, 0.05]} receiveShadow>
          <boxGeometry args={[0.14, 3.7, 4.42]} />
          <meshStandardMaterial
            color={COLORS.structMid}
            emissive={COLORS.problem}
            emissiveIntensity={heatFactor * 0.24}
            roughness={0.85}
          />
        </mesh>
        {/* Bunker floor slab */}
        <mesh position={[0, -4.25, 0.05]} receiveShadow>
          <boxGeometry args={[5.42, 0.14, 4.42]} />
          <meshStandardMaterial
            color={COLORS.structDark}
            emissive={COLORS.problem}
            emissiveIntensity={heatFactor * 0.14}
            roughness={0.82}
          />
        </mesh>

        {/* Acoustic foam panels on bunker back wall */}
        {acousticPanels.map(([px, py], i) => (
          <mesh key={i} position={[px, py, -1.98]} castShadow>
            <boxGeometry args={[0.5, 0.54, 0.08]} />
            <meshStandardMaterial
              color={COLORS.structDark}
              emissive={COLORS.problem}
              emissiveIntensity={heatFactor * 0.18}
              roughness={0.92}
            />
          </mesh>
        ))}

        {/* Bunker LED Perimeter Accent Strips (Ceiling + Floor Kick) */}
        <mesh position={[0, -0.72, -1.96]}>
          <boxGeometry args={[5.1, 0.05, 0.05]} />
          <meshStandardMaterial
            color={bunkerAccentColor}
            emissive={bunkerAccentColor}
            emissiveIntensity={(0.85 + heatFactor * 0.3) * Math.max(0.25, cutawayReveal)}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -4.15, -1.96]}>
          <boxGeometry args={[5.1, 0.04, 0.04]} />
          <meshStandardMaterial
            color={bunkerAccentColor}
            emissive={bunkerAccentColor}
            emissiveIntensity={(0.8 + heatFactor * 0.25) * Math.max(0.25, cutawayReveal)}
            toneMapped={false}
          />
        </mesh>

        {/* Front Subterranean Soil Cover — sliced dynamically via localClippingEnabled */}
        <mesh position={[0, -2.7, 2.08]} receiveShadow>
          <boxGeometry args={[6.8, 4.22, 0.52]} />
          <meshStandardMaterial
            color={COLORS.structDark}
            roughness={0.94}
            clippingPlanes={frontSoilClipPlanes}
            clipShadows
          />
        </mesh>

        {/* Glowing cyan cutaway scan beam while clipping plane slices open in Scene 2 */}
        {isSlicing && (
          <mesh position={[0, clipY, 2.36]}>
            <boxGeometry args={[6.84, 0.05, 0.06]} />
            <meshStandardMaterial
              color={COLORS.solution}
              emissive={COLORS.solution}
              emissiveIntensity={2.4}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};
