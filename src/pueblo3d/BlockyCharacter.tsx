import React, { useMemo } from 'react';
import { seeded } from '../pueblo/palette';

export type CharacterExpression = 'neutral' | 'happy' | 'sad' | 'shocked' | 'speaking';
export type CharacterHat = 'none' | 'baker' | 'longHair' | 'momHair' | 'cap';

export interface BlockyCharacterProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  shirtColor: string;
  pantsColor?: string;
  skinColor?: string;
  hairColor?: string;
  hat?: CharacterHat;
  expression?: CharacterExpression;
  hasNotebook?: boolean;
  isSitting?: boolean;
  isCrying?: boolean;
  walkPhase?: number;
  armRaise?: number; // 0..1 raises right arm (e.g. holding notebook or waving)
  disappearProgress?: number; // 0 = solid, 0..1 = bursts into 3D voxel cubes
  disappearColor?: string;
  glowColor?: string;
  glowIntensity?: number;
  frame: number;
}

export const BlockyCharacter: React.FC<BlockyCharacterProps> = ({
  position,
  rotationY = 0,
  scale = 1,
  shirtColor,
  pantsColor = '#334155',
  skinColor = '#FCD5B5',
  hairColor = '#3B2820',
  hat = 'none',
  expression = 'neutral',
  hasNotebook = true,
  isSitting = false,
  isCrying = false,
  walkPhase = 0,
  armRaise = 0,
  disappearProgress = 0,
  disappearColor = '#FF4D4D',
  glowColor,
  glowIntensity = 0,
  frame,
}) => {
  const isSolidVisible = disappearProgress < 0.14;
  const solidScale = disappearProgress > 0 ? Math.max(0.001, 1 - disappearProgress * 4.5) : 1;

  // Deterministic 3D voxel burst cubes when character disappears!
  const cubes = useMemo(() => {
    return Array.from({ length: 34 }).map((_, i) => ({
      x0: (seeded(i * 3 + 1) - 0.5) * 0.75,
      y0: 0.3 + seeded(i * 5 + 2) * 1.55,
      z0: (seeded(i * 7 + 3) - 0.5) * 0.55,
      vx: (seeded(i * 11 + 4) - 0.5) * 2.8,
      vy: 0.9 + seeded(i * 13 + 5) * 2.8,
      vz: (seeded(i * 17 + 6) - 0.5) * 2.4,
      size: 0.08 + seeded(i * 19 + 7) * 0.12,
      alt: i % 2 === 0,
    }));
  }, []);

  const legSwing = isSitting ? 0 : Math.sin(walkPhase) * 0.55;
  const armSwing = isSitting ? 0 : Math.sin(walkPhase) * 0.45;
  const bounceY = isSitting ? 0 : Math.abs(Math.sin(walkPhase)) * 0.06;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Soft contact shadow on ground */}
      {isSolidVisible && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.52, 16]} />
          <meshBasicMaterial color="#0F172A" transparent opacity={0.28} />
        </mesh>
      )}

      {/* ===================== SOLID BLOCKY CHARACTER ===================== */}
      {isSolidVisible && (
        <group position={[0, bounceY, 0]} scale={[solidScale, solidScale, solidScale]}>
          {/* Left & Right Legs */}
          <group
            position={[-0.17, isSitting ? 0.55 : 0.68, isSitting ? 0.12 : 0]}
            rotation={[isSitting ? -Math.PI / 2.1 : legSwing, 0, 0]}
          >
            <mesh position={[0, -0.32, 0]}>
              <boxGeometry args={[0.28, 0.66, 0.3]} />
              <meshStandardMaterial color={pantsColor} roughness={0.82} />
            </mesh>
            {/* Shoe */}
            <mesh position={[0, -0.63, 0.06]}>
              <boxGeometry args={[0.3, 0.14, 0.4]} />
              <meshStandardMaterial color="#1E293B" roughness={0.75} />
            </mesh>
          </group>

          <group
            position={[0.17, isSitting ? 0.55 : 0.68, isSitting ? 0.12 : 0]}
            rotation={[isSitting ? -Math.PI / 2.1 : -legSwing, 0, 0]}
          >
            <mesh position={[0, -0.32, 0]}>
              <boxGeometry args={[0.28, 0.66, 0.3]} />
              <meshStandardMaterial color={pantsColor} roughness={0.82} />
            </mesh>
            {/* Shoe */}
            <mesh position={[0, -0.63, 0.06]}>
              <boxGeometry args={[0.3, 0.14, 0.4]} />
              <meshStandardMaterial color="#1E293B" roughness={0.75} />
            </mesh>
          </group>

          {/* Torso */}
          <mesh position={[0, isSitting ? 0.92 : 1.04, 0]}>
            <boxGeometry args={[0.66, 0.72, 0.38]} />
            <meshStandardMaterial
              color={shirtColor}
              emissive={glowColor ?? '#000000'}
              emissiveIntensity={glowIntensity}
              roughness={0.75}
            />
          </mesh>

          {/* Baker Apron if hat === 'baker' */}
          {hat === 'baker' && (
            <mesh position={[0, 0.96, 0.2]}>
              <boxGeometry args={[0.56, 0.76, 0.04]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
            </mesh>
          )}

          {/* Hanging Pocket Notebook on neck lanyard ("libreta en el cuello") */}
          {hasNotebook && (
            <group position={[0, isSitting ? 0.96 : 1.08, 0.21]}>
              {/* Cord */}
              <mesh position={[0, 0.16, -0.01]}>
                <torusGeometry args={[0.12, 0.014, 6, 14, Math.PI]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
              </mesh>
              {/* Mini notebook */}
              <mesh position={[0.02, -0.02, 0.015]}>
                <boxGeometry args={[0.2, 0.28, 0.05]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
              </mesh>
              <mesh position={[-0.1, -0.02, 0.018]}>
                <boxGeometry args={[0.045, 0.285, 0.056]} />
                <meshStandardMaterial color="#334155" roughness={0.7} />
              </mesh>
            </group>
          )}

          {/* Left Arm */}
          <group
            position={[-0.46, isSitting ? 1.2 : 1.32, 0]}
            rotation={[-armSwing, 0, 0.08]}
          >
            <mesh position={[0, -0.28, 0]}>
              <boxGeometry args={[0.22, 0.64, 0.24]} />
              <meshStandardMaterial color={shirtColor} roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.62, 0]}>
              <boxGeometry args={[0.2, 0.16, 0.2]} />
              <meshStandardMaterial color={skinColor} roughness={0.75} />
            </mesh>
          </group>

          {/* Right Arm (can raise to hold notebook or wave) */}
          <group
            position={[0.46, isSitting ? 1.2 : 1.32, 0]}
            rotation={[armSwing - armRaise * 1.4, 0, -0.08 - armRaise * 0.18]}
          >
            <mesh position={[0, -0.28, 0]}>
              <boxGeometry args={[0.22, 0.64, 0.24]} />
              <meshStandardMaterial color={shirtColor} roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.62, 0]}>
              <boxGeometry args={[0.2, 0.16, 0.2]} />
              <meshStandardMaterial color={skinColor} roughness={0.75} />
            </mesh>
          </group>

          {/* ===================== EXPRESSIVE STYLIZED HEAD ===================== */}
          <group
            position={[0, isSitting ? 1.56 : 1.68, 0]}
            rotation={[expression === 'sad' ? 0.28 : 0, 0, 0]}
          >
            {/* Blocky-rounded Roblox-style head */}
            <mesh>
              <boxGeometry args={[0.62, 0.6, 0.58]} />
              <meshStandardMaterial
                color={skinColor}
                emissive={glowColor ?? '#000000'}
                emissiveIntensity={glowIntensity * 0.6}
                roughness={0.72}
              />
            </mesh>

            {/* Big expressive stylized eyes (like TikTok reference!) */}
            {[-0.15, 0.15].map((ex, i) => (
              <group key={i} position={[ex, 0.05, 0.295]}>
                {/* White sclera */}
                <mesh>
                  <boxGeometry args={[0.16, 0.18, 0.02]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                </mesh>
                {/* Dark pupil */}
                <mesh position={[0, expression === 'sad' ? -0.02 : 0, 0.014]}>
                  <boxGeometry args={[0.08, 0.1, 0.02]} />
                  <meshStandardMaterial color="#0F172A" roughness={0.2} />
                </mesh>
                {/* Tiny specular eye highlight */}
                <mesh position={[0.025, 0.03, 0.026]}>
                  <boxGeometry args={[0.03, 0.03, 0.01]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                {/* Eyebrow */}
                <mesh
                  position={[0, 0.13, 0.01]}
                  rotation={[
                    0,
                    0,
                    expression === 'sad'
                      ? i === 0
                        ? 0.25
                        : -0.25
                      : expression === 'shocked'
                        ? 0
                        : 0,
                  ]}
                >
                  <boxGeometry args={[0.18, 0.035, 0.02]} />
                  <meshStandardMaterial color={hairColor} roughness={0.8} />
                </mesh>
              </group>
            ))}

            {/* Animated 3D Teardrops when crying (Scene 5) */}
            {isCrying &&
              [-0.15, 0.15].map((tx, i) => {
                const t = ((frame * 0.045 + i * 0.5) % 1);
                return (
                  <mesh key={i} position={[tx, -0.04 - t * 0.36, 0.32]}>
                    <sphereGeometry args={[0.042, 8, 8]} />
                    <meshBasicMaterial color="#38BDF8" toneMapped={false} transparent opacity={1 - t} />
                  </mesh>
                );
              })}

            {/* Mouth based on expression */}
            {expression === 'neutral' && (
              <mesh position={[0, -0.14, 0.3]}>
                <boxGeometry args={[0.16, 0.035, 0.02]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            )}
            {expression === 'happy' && (
              <mesh position={[0, -0.14, 0.3]}>
                <boxGeometry args={[0.24, 0.075, 0.02]} />
                <meshStandardMaterial color="#FFFFFF" />
              </mesh>
            )}
            {expression === 'sad' && (
              <mesh position={[0, -0.16, 0.3]} rotation={[0, 0, 0.12]}>
                <boxGeometry args={[0.15, 0.035, 0.02]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            )}
            {(expression === 'shocked' || expression === 'speaking') && (
              <mesh position={[0, -0.15, 0.3]}>
                <boxGeometry
                  args={[
                    expression === 'shocked' ? 0.14 : 0.18,
                    expression === 'shocked'
                      ? 0.15
                      : 0.05 + 0.07 * Math.abs(Math.sin(frame * 0.55)),
                    0.02,
                  ]}
                />
                <meshStandardMaterial color="#0F172A" />
              </mesh>
            )}

            {/* Hair / Hat variations */}
            {hat === 'none' && (
              <mesh position={[0, 0.32, -0.03]}>
                <boxGeometry args={[0.66, 0.18, 0.62]} />
                <meshStandardMaterial color={hairColor} roughness={0.85} />
              </mesh>
            )}
            {hat === 'cap' && (
              <group position={[0, 0.32, 0]}>
                <mesh>
                  <boxGeometry args={[0.66, 0.18, 0.62]} />
                  <meshStandardMaterial color="#EF4444" roughness={0.7} />
                </mesh>
                <mesh position={[0, -0.04, 0.42]}>
                  <boxGeometry args={[0.62, 0.06, 0.32]} />
                  <meshStandardMaterial color="#DC2626" roughness={0.7} />
                </mesh>
              </group>
            )}
            {hat === 'baker' && (
              <group position={[0, 0.46, 0]}>
                <mesh position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.32, 0.32, 0.2, 12]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.16, 0]}>
                  <sphereGeometry args={[0.38, 12, 12]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
                </mesh>
              </group>
            )}
            {hat === 'longHair' && (
              <group>
                <mesh position={[0, 0.32, -0.04]}>
                  <boxGeometry args={[0.68, 0.18, 0.64]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                <mesh position={[0, -0.08, -0.32]}>
                  <boxGeometry args={[0.68, 0.72, 0.18]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                {/* Cute yellow/pink hair bow */}
                <mesh position={[0.24, 0.38, 0.2]}>
                  <boxGeometry args={[0.18, 0.12, 0.08]} />
                  <meshStandardMaterial color="#FBBF24" roughness={0.5} />
                </mesh>
              </group>
            )}
            {hat === 'momHair' && (
              <group>
                <mesh position={[0, 0.32, -0.03]}>
                  <boxGeometry args={[0.68, 0.18, 0.64]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                <mesh position={[0, 0.12, -0.36]}>
                  <sphereGeometry args={[0.24, 10, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      )}

      {/* ===================== 3D VOXEL PARTICLE DISAPPEARANCE BURST ===================== */}
      {disappearProgress > 0.01 && (
        <group>
          {cubes.map((c, idx) => {
            const t = Math.min(1, disappearProgress);
            const px = c.x0 + c.vx * t;
            const py = c.y0 + c.vy * t;
            const pz = c.z0 + c.vz * t;
            const op = Math.max(0, 1 - t);
            return (
              <mesh
                key={idx}
                position={[px, py, pz]}
                rotation={[t * 4 + idx, t * 3 + idx, 0]}
              >
                <boxGeometry args={[c.size, c.size, c.size]} />
                <meshBasicMaterial
                  color={c.alt ? disappearColor : shirtColor}
                  toneMapped={false}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
