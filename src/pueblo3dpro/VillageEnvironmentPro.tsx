import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../data/puebloTimestamps';
import { clamp01 } from '../pueblo/palette';
import { SkyDome } from './SkyDome';
import { VillageTextures } from './textures';

interface VillageEnvironmentProProps {
  frame: number;
  textures: VillageTextures;
}

const SoftTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.2, 18]} />
      <meshBasicMaterial color="#0F172A" transparent opacity={0.22} />
    </mesh>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.18, 0.28, 2.0, 10]} />
      <meshStandardMaterial color="#6D4428" roughness={0.92} />
    </mesh>
    <mesh position={[0, 2.45, 0]}>
      <sphereGeometry args={[1.05, 14, 12]} />
      <meshStandardMaterial color="#45A856" roughness={0.85} />
    </mesh>
    <mesh position={[0.6, 2.15, 0.35]}>
      <sphereGeometry args={[0.72, 12, 10]} />
      <meshStandardMaterial color="#388E47" roughness={0.88} />
    </mesh>
    <mesh position={[-0.55, 2.2, -0.25]}>
      <sphereGeometry args={[0.76, 12, 10]} />
      <meshStandardMaterial color="#58BF67" roughness={0.84} />
    </mesh>
  </group>
);

const TexturedHouse: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  wallMap: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  roofColor: string;
  sunsetT: number;
  width?: number;
  height?: number;
  depth?: number;
}> = ({
  position,
  rotationY = 0,
  wallMap,
  woodMap,
  roofColor,
  sunsetT,
  width = 3.9,
  height = 3.2,
  depth = 3.5,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Stucco walls */}
    <mesh position={[0, height / 2, 0]}>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial map={wallMap} roughness={0.9} />
    </mesh>
    {/* Terracotta pitched roof */}
    <mesh position={[0, height + 0.95, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[Math.max(width, depth) * 0.78, 2.0, 4]} />
      <meshStandardMaterial color={roofColor} roughness={0.82} />
    </mesh>
    {/* Wooden arched-style door */}
    <mesh position={[0, 0.88, depth / 2 + 0.04]}>
      <boxGeometry args={[0.9, 1.76, 0.08]} />
      <meshStandardMaterial map={woodMap} roughness={0.85} />
    </mesh>
    <mesh position={[0.28, 0.88, depth / 2 + 0.1]}>
      <sphereGeometry args={[0.055, 8, 8]} />
      <meshStandardMaterial color="#FBBF24" roughness={0.3} metalness={0.6} />
    </mesh>
    {/* Shutter windows that glow warm amber as twilight arrives! */}
    {[-1.15, 1.15].map((wx, i) => (
      <group key={i} position={[wx, 1.9, depth / 2 + 0.04]}>
        <mesh>
          <boxGeometry args={[0.84, 0.9, 0.06]} />
          <meshStandardMaterial color="#4B6B68" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[0.64, 0.7, 0.04]} />
          <meshStandardMaterial
            color={sunsetT > 0.3 ? '#FDE68A' : '#8AD8FF'}
            emissive="#FBBF24"
            emissiveIntensity={sunsetT * 1.1}
            roughness={0.25}
          />
        </mesh>
      </group>
    ))}
  </group>
);

const WarmStreetLamp: React.FC<{
  position: [number, number, number];
  sunsetT: number;
}> = ({ position, sunsetT }) => (
  <group position={position}>
    <mesh position={[0, 1.75, 0]}>
      <cylinderGeometry args={[0.055, 0.08, 3.5, 10]} />
      <meshStandardMaterial color="#273142" roughness={0.45} metalness={0.55} />
    </mesh>
    <mesh position={[0, 3.6, 0]}>
      <sphereGeometry args={[0.22, 12, 12]} />
      <meshStandardMaterial
        color="#FFF3C4"
        emissive="#FBBF24"
        emissiveIntensity={0.35 + sunsetT * 1.6}
        toneMapped={false}
      />
    </mesh>
    {sunsetT > 0.25 && (
      <pointLight position={[0, 3.5, 0]} color="#FBBF24" intensity={sunsetT * 3.5} distance={9} />
    )}
  </group>
);

export const VillageEnvironmentPro: React.FC<VillageEnvironmentProProps> = ({
  frame,
  textures,
}) => {
  const sunsetT = clamp01(
    frame,
    PUEBLO_SCENES.s6Twist.start - 10,
    PUEBLO_SCENES.s6Twist.start + 55,
    Easing.inOut(Easing.cubic)
  );
  const tensionCloudy =
    clamp01(frame, PUEBLO_SCENES.s4Tension.start, PUEBLO_SCENES.s4Tension.start + 40) *
    (1 - sunsetT);

  const s2Broadcast =
    frame >= PUEBLO_SCENES.s2WorldRule.start && frame < PUEBLO_SCENES.s3Escalation.start;
  const s5RedAlert =
    clamp01(frame, PUEBLO_CUES.s5LoudspeakerRed - 8, PUEBLO_CUES.s5LoudspeakerRed + 24) *
    (1 - clamp01(frame, PUEBLO_SCENES.s6Twist.start, PUEBLO_SCENES.s6Twist.start + 15));

  const speakerWaveActive = s2Broadcast || s5RedAlert > 0.05;
  const speakerIsRed =
    s5RedAlert > 0.1 || (s2Broadcast && frame >= PUEBLO_CUES.s2LoudspeakerPeak - 20);
  const redBlink = 0.5 + 0.5 * Math.sin(frame * 0.45);

  // Soft rounded clouds
  const clouds = useMemo(
    () => [
      { x: -12, y: 12.8, z: -20, s: 1.5 },
      { x: 3.5, y: 14.2, z: -24, s: 1.8 },
      { x: 15, y: 12.0, z: -18, s: 1.3 },
    ],
    []
  );

  return (
    <group>
      {/* Gradient Sky Dome Shader + Stars */}
      <SkyDome sunsetT={sunsetT} tensionCloudy={tensionCloudy} frame={frame} />

      {/* Soft rounded puffy clouds */}
      {clouds.map((c, idx) => {
        const dx = c.x + Math.sin(frame * 0.004 + idx) * 1.1;
        const col = sunsetT > 0.4 ? '#FDE68A' : '#FFFFFF';
        return (
          <group key={idx} position={[dx, c.y, c.z]} scale={[c.s, c.s, c.s]}>
            <mesh position={[0, 0, 0]} scale={[1.6, 0.75, 0.9]}>
              <sphereGeometry args={[1.0, 12, 10]} />
              <meshStandardMaterial color={col} roughness={0.95} />
            </mesh>
            <mesh position={[-0.9, -0.1, 0.1]} scale={[1.1, 0.65, 0.8]}>
              <sphereGeometry args={[0.85, 10, 10]} />
              <meshStandardMaterial color={col} roughness={0.95} />
            </mesh>
            <mesh position={[0.9, -0.08, -0.1]} scale={[1.15, 0.65, 0.8]}>
              <sphereGeometry args={[0.85, 10, 10]} />
              <meshStandardMaterial color={col} roughness={0.95} />
            </mesh>
          </group>
        );
      })}

      {/* Soft Distant Rolling Hills / Mountains */}
      {[
        { pos: [-16, 4.2, -30] as [number, number, number], r: 9.5, h: 10.5 },
        { pos: [-3, 5.0, -33] as [number, number, number], r: 12, h: 12.8 },
        { pos: [12, 4.5, -31] as [number, number, number], r: 10.5, h: 11.5 },
      ].map((m, idx) => (
        <mesh key={idx} position={m.pos} scale={[1.2, 0.85, 0.9]}>
          <coneGeometry args={[m.r, m.h, 8]} />
          <meshStandardMaterial
            color={sunsetT > 0.4 ? '#25314D' : '#588276'}
            roughness={0.95}
          />
        </mesh>
      ))}

      {/* ===================== TEXTURED COBBLESTONE STREET & MEADOW ===================== */}
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[90, 0.16, 90]} />
        <meshStandardMaterial map={textures.grass} roughness={0.94} />
      </mesh>

      {/* Textured cobblestone street */}
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[44, 0.04, 5.4]} />
        <meshStandardMaterial map={textures.cobblestone} roughness={0.9} />
      </mesh>
      {/* Stone curbs */}
      <mesh position={[0, 0.06, -2.9]}>
        <boxGeometry args={[44, 0.12, 0.55]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.06, 2.9]}>
        <boxGeometry args={[44, 0.12, 0.55]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.88} />
      </mesh>

      {/* Cobblestone Circular Village Plaza */}
      <mesh position={[0, 0.025, -4.5]}>
        <cylinderGeometry args={[5.6, 5.7, 0.05, 32]} />
        <meshStandardMaterial map={textures.cobblestone} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.038, -4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.4, 0.12, 8, 36]} />
        <meshStandardMaterial color="#B8B2A6" roughness={0.88} />
      </mesh>

      {/* ===================== TEXTURED STUCCO VILLAGE HOUSES ===================== */}
      <TexturedHouse
        position={[-8.6, 0, -7.2]}
        rotationY={0.18}
        wallMap={textures.stuccoWarm}
        woodMap={textures.wood}
        roofColor="#C95A42"
        sunsetT={sunsetT}
      />
      <TexturedHouse
        position={[-3.3, 0, -11.4]}
        rotationY={0.05}
        wallMap={textures.stuccoCream}
        woodMap={textures.wood}
        roofColor="#B9543B"
        sunsetT={sunsetT}
        width={4.3}
      />
      <TexturedHouse
        position={[4.6, 0, -11.2]}
        rotationY={-0.1}
        wallMap={textures.stuccoPeach}
        woodMap={textures.wood}
        roofColor="#C7623E"
        sunsetT={sunsetT}
      />
      <TexturedHouse
        position={[10.5, 0, -6.5]}
        rotationY={-0.35}
        wallMap={textures.stuccoWarm}
        woodMap={textures.wood}
        roofColor="#AD4E3A"
        sunsetT={sunsetT}
      />

      {/* ===================== TEXTURED RED-AND-WHITE STRIPED BAKERY STALL ===================== */}
      <group position={[6.2, 0, -2.2]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[3.15, 1.16, 1.28]} />
          <meshStandardMaterial map={textures.wood} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.2, 0.06]}>
          <boxGeometry args={[3.35, 0.12, 1.44]} />
          <meshStandardMaterial color="#EED8B4" roughness={0.75} />
        </mesh>
        {[
          [-1.4, 0.55],
          [1.4, 0.55],
          [-1.4, -0.52],
          [1.4, -0.52],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 1.85, pz]}>
            <cylinderGeometry args={[0.075, 0.085, 2.5, 10]} />
            <meshStandardMaterial color="#6D3F20" roughness={0.85} />
          </mesh>
        ))}
        {/* Textured red-and-white striped fabric awning */}
        <mesh position={[0, 3.04, 0.12]} rotation={[0.26, 0, 0]}>
          <boxGeometry args={[3.42, 0.12, 1.95]} />
          <meshStandardMaterial map={textures.awning} roughness={0.8} />
        </mesh>
        {/* Golden artisan bread loaves */}
        {[-0.95, -0.35, 0.35, 0.95].map((bx, i) => (
          <mesh key={i} position={[bx, 1.38, 0.25]} rotation={[0, 0.2 * i, Math.PI / 2]}>
            <capsuleGeometry args={[0.13, 0.24, 6, 12]} />
            <meshStandardMaterial color="#D97706" roughness={0.72} />
          </mesh>
        ))}
      </group>

      {/* ===================== VINTAGE VILLAGE LOUDSPEAKER TOWER ===================== */}
      <group position={[0, 0, -6.8]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.7, 0.85, 0.84, 16]} />
          <meshStandardMaterial color="#78716C" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.4, 0]}>
          <cylinderGeometry args={[0.13, 0.18, 5.6, 14]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.55} />
        </mesh>
        <mesh position={[0, 5.85, 0]}>
          <cylinderGeometry args={[0.38, 0.4, 0.72, 16]} />
          <meshStandardMaterial
            color="#1E293B"
            emissive={speakerIsRed ? '#FF4D4D' : '#000000'}
            emissiveIntensity={speakerIsRed ? 0.5 + redBlink * 0.45 : 0}
            roughness={0.4}
            metalness={0.5}
          />
        </mesh>
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, i) => (
          <group key={i} position={[0, 5.85, 0]} rotation={[0, ang, 0]}>
            <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.42, 0.14, 0.82, 18]} />
              <meshStandardMaterial
                color={speakerIsRed ? '#FF5E5E' : '#CBD5E1'}
                emissive={speakerIsRed ? '#FF4D4D' : '#000000'}
                emissiveIntensity={speakerIsRed ? 0.45 + redBlink * 0.45 : 0}
                roughness={0.4}
                metalness={0.45}
              />
            </mesh>
          </group>
        ))}
        {/* Top alert beacon */}
        <mesh position={[0, 6.45, 0]}>
          <sphereGeometry args={[0.25, 14, 14]} />
          <meshStandardMaterial
            color={speakerIsRed ? '#FF4D4D' : '#94A3B8'}
            emissive={speakerIsRed ? '#FF4D4D' : '#000000'}
            emissiveIntensity={speakerIsRed ? 0.9 + redBlink * 0.8 : 0}
            toneMapped={false}
          />
        </mesh>
        {speakerWaveActive &&
          [0, 1, 2].map((idx) => {
            const t = ((frame * 0.032 + idx * 0.33) % 1);
            const r = 0.85 + t * 3.8;
            return (
              <mesh key={idx} position={[0, 5.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r, 0.06, 10, 32]} />
                <meshBasicMaterial
                  color={speakerIsRed ? '#FF4D4D' : '#FFFFFF'}
                  toneMapped={false}
                  transparent
                  opacity={(1 - t) * (speakerIsRed ? 0.88 : 0.65)}
                />
              </mesh>
            );
          })}
        {s5RedAlert > 0.05 && (
          <pointLight
            position={[0, 5.6, 1.2]}
            color="#FF4D4D"
            intensity={(4.5 + redBlink * 5) * s5RedAlert}
            distance={14}
          />
        )}
      </group>

      {/* ===================== TEXTURED WOODEN PLAZA BENCH ===================== */}
      <group position={[0, 0, -3.5]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[2.65, 0.12, 0.68]} />
          <meshStandardMaterial map={textures.wood} roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.0, -0.28]}>
          <boxGeometry args={[2.65, 0.52, 0.1]} />
          <meshStandardMaterial map={textures.wood} roughness={0.82} />
        </mesh>
        {[-1.08, 1.08].map((lx, i) => (
          <mesh key={i} position={[lx, 0.28, 0]}>
            <boxGeometry args={[0.14, 0.56, 0.62]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.5} />
          </mesh>
        ))}
      </group>

      {/* Warm Vintage Streetlamps */}
      <WarmStreetLamp position={[-3.4, 0, -5.2]} sunsetT={sunsetT} />
      <WarmStreetLamp position={[3.4, 0, -5.2]} sunsetT={sunsetT} />

      {/* Lush Soft Trees */}
      <SoftTree position={[-5.4, 0, -4.2]} scale={1.1} />
      <SoftTree position={[5.6, 0, -6.2]} scale={1.14} />
      <SoftTree position={[-7.8, 0, -1.6]} scale={0.96} />
      <SoftTree position={[9.8, 0, -1.8]} scale={1.06} />
    </group>
  );
};
