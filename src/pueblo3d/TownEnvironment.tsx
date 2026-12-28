import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Easing } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../data/puebloTimestamps';
import { clamp01 } from '../pueblo/palette';

interface TownEnvironmentProps {
  frame: number;
}

const StylizedTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    {/* Contact shadow */}
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.15, 16]} />
      <meshBasicMaterial color="#1E293B" transparent opacity={0.22} />
    </mesh>
    {/* Trunk */}
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.2, 0.28, 2.0, 8]} />
      <meshStandardMaterial color="#7C4A2D" roughness={0.9} />
    </mesh>
    {/* Lush stylized blocky/round foliage puffs */}
    <mesh position={[0, 2.45, 0]}>
      <dodecahedronGeometry args={[1.1, 0]} />
      <meshStandardMaterial color="#2ECC71" roughness={0.82} />
    </mesh>
    <mesh position={[0.55, 2.1, 0.35]}>
      <dodecahedronGeometry args={[0.72, 0]} />
      <meshStandardMaterial color="#27AE60" roughness={0.85} />
    </mesh>
    <mesh position={[-0.5, 2.2, -0.25]}>
      <dodecahedronGeometry args={[0.76, 0]} />
      <meshStandardMaterial color="#38D37A" roughness={0.82} />
    </mesh>
  </group>
);

const StylizedHouse: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  wallColor: string;
  roofColor: string;
  width?: number;
  height?: number;
  depth?: number;
}> = ({
  position,
  rotationY = 0,
  wallColor,
  roofColor,
  width = 3.8,
  height = 3.0,
  depth = 3.4,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Main blocky body */}
    <mesh position={[0, height / 2, 0]}>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={wallColor} roughness={0.85} />
    </mesh>
    {/* Pitched roof */}
    <mesh position={[0, height + 0.95, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[Math.max(width, depth) * 0.78, 2.0, 4]} />
      <meshStandardMaterial color={roofColor} roughness={0.8} />
    </mesh>
    {/* Front door */}
    <mesh position={[0, 0.85, depth / 2 + 0.03]}>
      <boxGeometry args={[0.85, 1.7, 0.08]} />
      <meshStandardMaterial color="#8B5A2B" roughness={0.8} />
    </mesh>
    {/* Door knob */}
    <mesh position={[0.26, 0.85, depth / 2 + 0.09]}>
      <sphereGeometry args={[0.06, 8, 8]} />
      <meshStandardMaterial color="#FBBF24" roughness={0.3} metalness={0.5} />
    </mesh>
    {/* Two bright front windows */}
    {[-1.1, 1.1].map((wx, i) => (
      <group key={i} position={[wx, 1.8, depth / 2 + 0.03]}>
        <mesh>
          <boxGeometry args={[0.78, 0.78, 0.06]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[0.64, 0.64, 0.04]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.2} roughness={0.2} />
        </mesh>
      </group>
    ))}
  </group>
);

const FlowerPlanter: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.25, 0]}>
      <boxGeometry args={[1.4, 0.5, 0.65]} />
      <meshStandardMaterial color="#A0522D" roughness={0.88} />
    </mesh>
    <mesh position={[0, 0.52, 0]}>
      <boxGeometry args={[1.26, 0.14, 0.52]} />
      <meshStandardMaterial color="#27AE60" roughness={0.85} />
    </mesh>
    {[
      [-0.4, '#FF5E7E'],
      [-0.12, '#FBBF24'],
      [0.16, '#FF6B6B'],
      [0.42, '#F472B6'],
    ].map(([fx, col], idx) => (
      <mesh key={idx} position={[fx as number, 0.68, (idx % 2 === 0 ? 0.08 : -0.08)]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color={col as string} roughness={0.7} />
      </mesh>
    ))}
  </group>
);

export const TownEnvironment: React.FC<TownEnvironmentProps> = ({ frame }) => {
  // Sunset/emotional color shift for Scene 6 & Scene 7 (warm golden + cyan twilight)
  const sunsetT = clamp01(frame, PUEBLO_SCENES.s6Twist.start - 10, PUEBLO_SCENES.s6Twist.start + 55, Easing.inOut(Easing.cubic));
  const tensionCloudy =
    clamp01(frame, PUEBLO_SCENES.s4Tension.start, PUEBLO_SCENES.s4Tension.start + 40) *
    (1 - sunsetT);

  // Loudspeaker red alert states (Scene 2 broadcast & Scene 5 climax ignition)
  const s2Broadcast =
    frame >= PUEBLO_SCENES.s2WorldRule.start && frame < PUEBLO_SCENES.s3Escalation.start;
  const s5RedAlert = clamp01(
    frame,
    PUEBLO_CUES.s5LoudspeakerRed - 8,
    PUEBLO_CUES.s5LoudspeakerRed + 24
  ) * (1 - clamp01(frame, PUEBLO_SCENES.s6Twist.start, PUEBLO_SCENES.s6Twist.start + 15));

  const speakerWaveActive = s2Broadcast || s5RedAlert > 0.05;
  const speakerIsRed =
    s5RedAlert > 0.1 ||
    (s2Broadcast && frame >= PUEBLO_CUES.s2LoudspeakerPeak - 20);
  const redBlink = 0.5 + 0.5 * Math.sin(frame * 0.45);

  const { scene } = useThree();

  const skyColor = useMemo(() => {
    const day = new THREE.Color('#6EC5FF');
    const overcast = new THREE.Color('#7C97B3');
    const sunset = new THREE.Color('#1B2444');
    return day.clone().lerp(overcast, tensionCloudy * 0.55).lerp(sunset, sunsetT);
  }, [tensionCloudy, sunsetT]);

  useLayoutEffect(() => {
    scene.background = skyColor;
    scene.fog = new THREE.Fog(skyColor, 28, 62);
  }, [scene, skyColor]);

  // Fluffy drifting clouds
  const clouds = useMemo(
    () => [
      { x: -11, y: 12.5, z: -18, s: 1.4 },
      { x: 4, y: 13.8, z: -22, s: 1.7 },
      { x: 14, y: 11.8, z: -16, s: 1.2 },
      { x: -3, y: 11.2, z: -14, s: 1.1 },
    ],
    []
  );

  return (
    <group>
      {/* Warm Glowing Sun / Sunset Orb in the sky */}
      <mesh position={[8.5, 13.5 - sunsetT * 6.2, -32]}>
        <sphereGeometry args={[2.6 + sunsetT * 1.3, 20, 20]} />
        <meshBasicMaterial
          color={sunsetT > 0.35 ? '#FBBF24' : '#FFF7C2'}
          toneMapped={false}
        />
      </mesh>
      {sunsetT > 0.05 && (
        <mesh position={[8.5, 7.3, -33]}>
          <circleGeometry args={[12.5, 32]} />
          <meshBasicMaterial
            color="#FBBF24"
            transparent
            opacity={sunsetT * 0.28}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Fluffy Low-Poly Clouds */}
      {clouds.map((c, i) => {
        const driftX = c.x + Math.sin(frame * 0.004 + i) * 1.2;
        const cloudColor = sunsetT > 0.45 ? '#FCD34D' : '#FFFFFF';
        return (
          <group key={i} position={[driftX, c.y, c.z]} scale={[c.s, c.s, c.s]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[2.6, 0.85, 1.4]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} />
            </mesh>
            <mesh position={[-0.7, 0.42, 0.1]}>
              <boxGeometry args={[1.3, 0.65, 1.1]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} />
            </mesh>
            <mesh position={[0.6, 0.35, -0.1]}>
              <boxGeometry args={[1.2, 0.55, 1.0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} />
            </mesh>
          </group>
        );
      })}

      {/* Distant Stylized Snow-Capped Low-Poly Mountains (cleanly layered without z-fighting) */}
      {[
        { pos: [-16, 4.5, -28] as [number, number, number], r: 8.5, h: 11 },
        { pos: [-4, 5.5, -31] as [number, number, number], r: 10.5, h: 13.5 },
        { pos: [11, 4.8, -29] as [number, number, number], r: 9.5, h: 12 },
        { pos: [22, 3.8, -26] as [number, number, number], r: 7.5, h: 9.5 },
      ].map((m, idx) => (
        <group key={idx} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.r, m.h, 5]} />
            <meshStandardMaterial
              color={sunsetT > 0.4 ? '#334155' : '#64748B'}
              roughness={0.95}
            />
          </mesh>
          {/* Snow cap slightly proud of mountain surface so zero z-fighting */}
          <mesh position={[0, m.h * 0.34, 0]}>
            <coneGeometry args={[m.r * 0.37, m.h * 0.345, 5]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* ===================== GROUND, GRASS & TOWN PLAZA ===================== */}
      {/* Bright stylized green grass base */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <boxGeometry args={[80, 0.16, 80]} />
        <meshStandardMaterial color={sunsetT > 0.4 ? '#256B45' : '#4ADE80'} roughness={0.92} />
      </mesh>

      {/* Main cobblestone street (running left-right along z = 0) */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[42, 0.04, 5.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.88} />
      </mesh>
      {/* Sidewalk curbs */}
      <mesh position={[0, 0.06, -2.8]}>
        <boxGeometry args={[42, 0.12, 0.55]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.06, 2.8]}>
        <boxGeometry args={[42, 0.12, 0.55]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>

      {/* Circular Central Town Plaza (around x = 0, z = -4.5) */}
      <mesh position={[0, 0.02, -4.5]} receiveShadow>
        <cylinderGeometry args={[5.4, 5.5, 0.05, 28]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.035, -4.5]}>
        <cylinderGeometry args={[3.8, 3.8, 0.04, 24]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
      </mesh>

      {/* ===================== COLORFUL STYLIZED HOUSES ===================== */}
      <StylizedHouse position={[-8.5, 0, -7.2]} rotationY={0.18} wallColor="#FDE68A" roofColor="#EF4444" />
      <StylizedHouse position={[-3.2, 0, -11.4]} rotationY={0.05} wallColor="#F8FAFC" roofColor="#3B82F6" width={4.2} />
      <StylizedHouse position={[4.6, 0, -11.2]} rotationY={-0.1} wallColor="#FBCFE8" roofColor="#F97316" />
      <StylizedHouse position={[10.5, 0, -6.4]} rotationY={-0.35} wallColor="#BFDBFE" roofColor="#8B5CF6" />

      {/* ===================== RED-AND-WHITE STRIPED BAKERY STALL ("PANADERÍA") ===================== */}
      {/* Located at x = 6.2, z = -2.2 so Scene 3B cuts straight to it — nods directly to the TikTok stall! */}
      <group position={[6.2, 0, -2.2]} rotation={[0, -0.35, 0]}>
        {/* Wooden counter body */}
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[3.1, 1.16, 1.25]} />
          <meshStandardMaterial color="#B45309" roughness={0.85} />
        </mesh>
        {/* Light tabletop counter */}
        <mesh position={[0, 1.2, 0.05]}>
          <boxGeometry args={[3.3, 0.12, 1.42]} />
          <meshStandardMaterial color="#FDE68A" roughness={0.7} />
        </mesh>
        {/* Two wooden support posts */}
        <mesh position={[-1.4, 1.85, 0.55]}>
          <boxGeometry args={[0.14, 2.5, 0.14]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
        <mesh position={[1.4, 1.85, 0.55]}>
          <boxGeometry args={[0.14, 2.5, 0.14]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
        <mesh position={[-1.4, 1.85, -0.52]}>
          <boxGeometry args={[0.14, 2.5, 0.14]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
        <mesh position={[1.4, 1.85, -0.52]}>
          <boxGeometry args={[0.14, 2.5, 0.14]} />
          <meshStandardMaterial color="#78350F" roughness={0.85} />
        </mesh>
        {/* Red-and-white striped awning slats (iconic TikTok reference detail!) */}
        {Array.from({ length: 9 }).map((_, idx) => (
          <mesh
            key={idx}
            position={[-1.44 + idx * 0.36, 3.02, 0.12]}
            rotation={[0.26, 0, 0]}
          >
            <boxGeometry args={[0.36, 0.12, 1.9]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#EF4444' : '#FFFFFF'}
              roughness={0.7}
            />
          </mesh>
        ))}
        {/* Cute golden bread loaves on the bakery counter */}
        {[-0.85, -0.35, 0.35, 0.85].map((bx, i) => (
          <mesh key={i} position={[bx, 1.38, 0.25]} rotation={[0, 0.15 * i, 0]}>
            <capsuleGeometry args={[0.14, 0.22, 6, 10]} />
            <meshStandardMaterial color="#D97706" roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* ===================== CENTRAL TOWN LOUDSPEAKER TOWER ===================== */}
      {/* Located at x = 0, z = -6.8 towering above the plaza */}
      <group position={[0, 0, -6.8]}>
        {/* Concrete pedestal */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.68, 0.82, 0.8, 12]} />
          <meshStandardMaterial color="#64748B" roughness={0.85} />
        </mesh>
        {/* Tall metal pole */}
        <mesh position={[0, 3.4, 0]}>
          <cylinderGeometry args={[0.14, 0.18, 5.6, 12]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.45} />
        </mesh>
        {/* Speaker core box */}
        <mesh position={[0, 5.85, 0]}>
          <boxGeometry args={[0.76, 0.76, 0.76]} />
          <meshStandardMaterial
            color="#1E293B"
            emissive={speakerIsRed ? '#FF4D4D' : '#000000'}
            emissiveIntensity={speakerIsRed ? 0.55 + redBlink * 0.45 : 0}
            roughness={0.4}
          />
        </mesh>
        {/* 4 directional megaphones pointing outward */}
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, i) => (
          <group key={i} position={[0, 5.85, 0]} rotation={[0, ang, 0]}>
            <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.42, 0.16, 0.78, 16, 1, false]} />
              <meshStandardMaterial
                color={speakerIsRed ? '#FF4D4D' : '#E2E8F0'}
                emissive={speakerIsRed ? '#FF4D4D' : '#000000'}
                emissiveIntensity={speakerIsRed ? 0.4 + redBlink * 0.45 : 0}
                roughness={0.45}
              />
            </mesh>
          </group>
        ))}
        {/* Top alert beacon dome */}
        <mesh position={[0, 6.45, 0]}>
          <sphereGeometry args={[0.26, 14, 14]} />
          <meshStandardMaterial
            color={speakerIsRed ? '#FF4D4D' : '#94A3B8'}
            emissive={speakerIsRed ? '#FF4D4D' : '#000000'}
            emissiveIntensity={speakerIsRed ? 0.9 + redBlink * 0.8 : 0}
            toneMapped={false}
          />
        </mesh>
        {/* Animated 3D broadcast rings around loudspeaker */}
        {speakerWaveActive &&
          [0, 1, 2].map((idx) => {
            const t = ((frame * 0.032 + idx * 0.33) % 1);
            const r = 0.85 + t * 3.8;
            const op = (1 - t) * (speakerIsRed ? 0.88 : 0.65);
            return (
              <mesh key={idx} position={[0, 5.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r, 0.065, 10, 32]} />
                <meshBasicMaterial
                  color={speakerIsRed ? '#FF4D4D' : '#FFFFFF'}
                  toneMapped={false}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}
        {s5RedAlert > 0.05 && (
          <pointLight
            position={[0, 5.6, 1.2]}
            color="#FF4D4D"
            intensity={(4 + redBlink * 5) * s5RedAlert}
            distance={14}
          />
        )}
      </group>

      {/* ===================== PLAZA WOODEN BENCH (SCENES 4, 5, 6) ===================== */}
      <group position={[0, 0, -3.5]}>
        {/* Seat */}
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[2.6, 0.12, 0.68]} />
          <meshStandardMaterial color="#B45309" roughness={0.82} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 1.0, -0.28]}>
          <boxGeometry args={[2.6, 0.52, 0.1]} />
          <meshStandardMaterial color="#92400E" roughness={0.82} />
        </mesh>
        {/* Legs */}
        {[-1.08, 1.08].map((lx, i) => (
          <mesh key={i} position={[lx, 0.28, 0]}>
            <boxGeometry args={[0.14, 0.56, 0.62]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* ===================== TREES & FLOWER PLANTERS ===================== */}
      <StylizedTree position={[-5.4, 0, -4.2]} scale={1.08} />
      <StylizedTree position={[5.6, 0, -6.2]} scale={1.12} />
      <StylizedTree position={[-7.8, 0, -1.6]} scale={0.95} />
      <StylizedTree position={[9.8, 0, -1.8]} scale={1.05} />
      <StylizedTree position={[-1.2, 0, -10.5]} scale={1.15} />

      <FlowerPlanter position={[-3.6, 0, -2.5]} />
      <FlowerPlanter position={[3.3, 0, -2.5]} />
      <FlowerPlanter position={[-4.8, 0, 2.7]} />
    </group>
  );
};
