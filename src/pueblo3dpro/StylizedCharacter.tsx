import React, { useMemo } from 'react';
import { seeded } from '../pueblo/palette';

export type StylizedExpression = 'neutral' | 'happy' | 'sad' | 'shocked' | 'speaking';
export type StylizedHair = 'boy' | 'girl' | 'mom' | 'baker' | 'cap';

export interface StylizedCharacterProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  shirtColor: string;
  pantsColor?: string;
  shoeColor?: string;
  skinColor?: string;
  hairColor?: string;
  hairStyle?: StylizedHair;
  expression?: StylizedExpression;
  hasNotebook?: boolean;
  isSitting?: boolean;
  isCrying?: boolean;
  walkPhase?: number;
  armRaise?: number;
  disappearProgress?: number;
  disappearColor?: string;
  glowColor?: string;
  glowIntensity?: number;
  frame: number;
}

export const StylizedCharacter: React.FC<StylizedCharacterProps> = ({
  position,
  rotationY = 0,
  scale = 1,
  shirtColor,
  pantsColor = '#334155',
  shoeColor = '#6B4F3B',
  skinColor = '#F7C9A9',
  hairColor = '#3E2723',
  hairStyle = 'boy',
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
  const isSolidVisible = disappearProgress < 0.16;
  const solidScale = disappearProgress > 0 ? Math.max(0.001, 1 - disappearProgress * 4.5) : 1;

  // Shimmering glowing sphere & crystal motes when disappearing!
  const motes = useMemo(
    () =>
      Array.from({ length: 40 }).map((_, i) => ({
        x0: (seeded(i * 3 + 1) - 0.5) * 0.65,
        y0: 0.25 + seeded(i * 5 + 2) * 1.55,
        z0: (seeded(i * 7 + 3) - 0.5) * 0.5,
        vx: (seeded(i * 11 + 4) - 0.5) * 2.6,
        vy: 1.0 + seeded(i * 13 + 5) * 2.9,
        vz: (seeded(i * 17 + 6) - 0.5) * 2.2,
        r: 0.045 + seeded(i * 19 + 7) * 0.08,
        alt: i % 2 === 0,
      })),
    []
  );

  const legSwing = isSitting ? 0 : Math.sin(walkPhase) * 0.52;
  const armSwing = isSitting ? 0 : Math.sin(walkPhase) * 0.42;
  const breathe = Math.sin(frame * 0.09) * 0.014;
  const bounceY = isSitting ? 0 : Math.abs(Math.sin(walkPhase)) * 0.055;

  const headY = isSitting ? 1.54 : 1.68;
  const torsoY = isSitting ? 0.92 : 1.06;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Soft contact shadow */}
      {isSolidVisible && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.5, 20]} />
          <meshBasicMaterial color="#0F172A" transparent opacity={0.28} />
        </mesh>
      )}

      {isSolidVisible && (
        <group position={[0, bounceY, 0]} scale={[solidScale, solidScale, solidScale]}>
          {/* ===================== ROUNDED LEGS & SNEAKERS ===================== */}
          {[-0.15, 0.15].map((lx, idx) => (
            <group
              key={idx}
              position={[lx, isSitting ? 0.56 : 0.68, isSitting ? 0.14 : 0]}
              rotation={[isSitting ? -Math.PI / 2.15 : idx === 0 ? legSwing : -legSwing, 0, 0]}
            >
              {/* Soft capsule leg */}
              <mesh position={[0, -0.3, 0]}>
                <capsuleGeometry args={[0.115, 0.42, 6, 12]} />
                <meshStandardMaterial color={pantsColor} roughness={0.85} />
              </mesh>
              {/* Rounded sneaker with white sole */}
              <group position={[0, -0.58, 0.06]}>
                <mesh position={[0, 0.02, 0]} scale={[1, 0.72, 1.38]}>
                  <sphereGeometry args={[0.135, 12, 10]} />
                  <meshStandardMaterial color={shoeColor} roughness={0.75} />
                </mesh>
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.135, 0.14, 0.045, 12]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
                </mesh>
              </group>
            </group>
          ))}

          {/* ===================== SOFT ROUNDED HOODIE TORSO ===================== */}
          <group position={[0, torsoY + breathe, 0]}>
            <mesh scale={[1.05, 1.0, 0.82]}>
              <capsuleGeometry args={[0.27, 0.36, 8, 16]} />
              <meshStandardMaterial
                color={shirtColor}
                emissive={glowColor ?? '#000000'}
                emissiveIntensity={glowIntensity}
                roughness={0.85}
              />
            </mesh>
            {/* Cozy knit hoodie collar ring */}
            <mesh position={[0, 0.31, -0.02]} rotation={[Math.PI / 2 + 0.18, 0, 0]}>
              <torusGeometry args={[0.19, 0.065, 8, 16]} />
              <meshStandardMaterial color={shirtColor} roughness={0.88} />
            </mesh>
            {/* Baker apron */}
            {hairStyle === 'baker' && (
              <mesh position={[0, -0.04, 0.21]}>
                <boxGeometry args={[0.42, 0.62, 0.04]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
              </mesh>
            )}
            {/* Neck */}
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.09, 0.11, 0.16, 12]} />
              <meshStandardMaterial color={skinColor} roughness={0.75} />
            </mesh>
          </group>

          {/* ===================== HANGING LEATHER NOTEBOOK ON CORD ===================== */}
          {hasNotebook && (
            <group position={[0, torsoY + 0.02 + breathe, 0.23]}>
              <mesh position={[0, 0.17, -0.02]} rotation={[0.18, 0, 0]}>
                <torusGeometry args={[0.125, 0.013, 6, 16, Math.PI]} />
                <meshStandardMaterial color="#7C4A2D" roughness={0.8} />
              </mesh>
              {/* Warm leather cover */}
              <mesh position={[0, -0.03, 0.01]} rotation={[0, 0, 0.06]}>
                <boxGeometry args={[0.2, 0.25, 0.045]} />
                <meshStandardMaterial color="#784421" roughness={0.75} />
              </mesh>
              {/* Cream paper edge */}
              <mesh position={[0.095, -0.03, 0.01]} rotation={[0, 0, 0.06]}>
                <boxGeometry args={[0.02, 0.23, 0.035]} />
                <meshStandardMaterial color="#F7EFE1" roughness={0.85} />
              </mesh>
            </group>
          )}

          {/* ===================== ROUNDED ARMS & HANDS ===================== */}
          {/* Left arm */}
          <group
            position={[-0.35, torsoY + 0.22 + breathe, 0]}
            rotation={[-armSwing, 0, 0.14]}
          >
            <mesh position={[0, -0.22, 0]}>
              <capsuleGeometry args={[0.095, 0.36, 6, 12]} />
              <meshStandardMaterial color={shirtColor} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.46, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>
          </group>

          {/* Right arm */}
          <group
            position={[0.35, torsoY + 0.22 + breathe, 0]}
            rotation={[armSwing - armRaise * 1.35, 0, -0.14 - armRaise * 0.14]}
          >
            <mesh position={[0, -0.22, 0]}>
              <capsuleGeometry args={[0.095, 0.36, 6, 12]} />
              <meshStandardMaterial color={shirtColor} roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.46, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>
          </group>

          {/* ===================== PIXAR-LITE EXPRESSIVE ROUNDED HEAD ===================== */}
          <group
            position={[0, headY + breathe, 0]}
            rotation={[expression === 'sad' ? 0.22 : 0, 0, 0]}
          >
            {/* Sculpted smooth head */}
            <mesh scale={[1.0, 1.04, 0.96]}>
              <sphereGeometry args={[0.34, 18, 16]} />
              <meshStandardMaterial
                color={skinColor}
                emissive={glowColor ?? '#000000'}
                emissiveIntensity={glowIntensity * 0.45}
                roughness={0.68}
              />
            </mesh>

            {/* Cute rounded ears */}
            <mesh position={[-0.33, -0.02, -0.02]} scale={[0.55, 0.85, 0.65]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>
            <mesh position={[0.33, -0.02, -0.02]} scale={[0.55, 0.85, 0.65]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>

            {/* Cute button nose */}
            <mesh position={[0, -0.03, 0.33]} scale={[1, 0.85, 0.85]}>
              <sphereGeometry args={[0.052, 10, 10]} />
              <meshStandardMaterial color="#EEB390" roughness={0.65} />
            </mesh>

            {/* Soft rosy blush cheeks */}
            {[-0.17, 0.17].map((cx, i) => (
              <mesh key={i} position={[cx, -0.08, 0.285]} rotation={[0, cx > 0 ? 0.4 : -0.4, 0]}>
                <circleGeometry args={[0.065, 12]} />
                <meshBasicMaterial color="#FB7185" transparent opacity={0.28} />
              </mesh>
            ))}

            {/* Big glossy Pixar-lite eyes */}
            {[-0.125, 0.125].map((ex, i) => (
              <group key={i} position={[ex, 0.04, 0.285]}>
                {/* Eyeball */}
                <mesh scale={[1.0, 1.12, 0.6]}>
                  <sphereGeometry args={[0.082, 12, 12]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
                </mesh>
                {/* Warm hazel iris */}
                <mesh position={[0, expression === 'sad' ? -0.012 : 0, 0.038]} scale={[1, 1.08, 0.5]}>
                  <sphereGeometry args={[0.052, 12, 12]} />
                  <meshStandardMaterial color="#6D4C2F" roughness={0.2} />
                </mesh>
                {/* Deep pupil */}
                <mesh position={[0, expression === 'sad' ? -0.012 : 0, 0.054]} scale={[1, 1.05, 0.4]}>
                  <sphereGeometry args={[0.03, 10, 10]} />
                  <meshBasicMaterial color="#0F172A" />
                </mesh>
                {/* Glossy specular catchlight */}
                <mesh position={[0.02, 0.022, 0.064]}>
                  <sphereGeometry args={[0.015, 8, 8]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                {/* Expressive curved horizontal eyebrow */}
                <mesh
                  position={[0, 0.115, 0.02]}
                  rotation={[
                    0,
                    0,
                    Math.PI / 2 +
                      (expression === 'sad'
                        ? i === 0
                          ? 0.25
                          : -0.25
                        : expression === 'shocked'
                          ? i === 0
                            ? 0.16
                            : -0.16
                          : 0),
                  ]}
                >
                  <capsuleGeometry args={[0.017, 0.095, 4, 8]} />
                  <meshStandardMaterial color={hairColor} roughness={0.85} />
                </mesh>
              </group>
            ))}

            {/* Animated sparkling tears (Scene 5) */}
            {isCrying &&
              [-0.125, 0.125].map((tx, i) => {
                const t = ((frame * 0.045 + i * 0.5) % 1);
                return (
                  <mesh key={i} position={[tx, -0.04 - t * 0.28, 0.34]}>
                    <sphereGeometry args={[0.032, 8, 8]} />
                    <meshBasicMaterial color="#7DD3FC" toneMapped={false} transparent opacity={1 - t} />
                  </mesh>
                );
              })}

            {/* Expressive Mouth */}
            {expression === 'neutral' && (
              <mesh position={[0, -0.15, 0.31]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.015, 0.08, 4, 8]} />
                <meshStandardMaterial color="#8B4A3C" roughness={0.6} />
              </mesh>
            )}
            {expression === 'happy' && (
              <mesh position={[0, -0.14, 0.31]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.072, 0.018, 8, 14, Math.PI]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
              </mesh>
            )}
            {expression === 'sad' && (
              <mesh position={[0, -0.17, 0.31]}>
                <torusGeometry args={[0.06, 0.016, 6, 12, Math.PI]} />
                <meshStandardMaterial color="#8B4A3C" roughness={0.6} />
              </mesh>
            )}
            {(expression === 'shocked' || expression === 'speaking') && (
              <mesh
                position={[0, -0.15, 0.31]}
                scale={[
                  1,
                  expression === 'shocked' ? 1.25 : 0.65 + 0.55 * Math.abs(Math.sin(frame * 0.55)),
                  0.5,
                ]}
              >
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial color="#4A1D1F" roughness={0.6} />
              </mesh>
            )}

            {/* ===================== SCULPTED STYLIZED HAIR / HATS ===================== */}
            {hairStyle === 'boy' && (
              <group>
                <mesh position={[0, 0.14, -0.04]} scale={[1.08, 0.86, 1.06]}>
                  <sphereGeometry args={[0.33, 14, 12]} />
                  <meshStandardMaterial color={hairColor} roughness={0.85} />
                </mesh>
                {/* Tousled front bangs */}
                {[-0.16, -0.04, 0.09, 0.2].map((hx, idx) => (
                  <mesh
                    key={idx}
                    position={[hx, 0.28 + (idx % 2) * 0.03, 0.16]}
                    rotation={[0.45, 0, (idx - 1.5) * 0.25]}
                  >
                    <sphereGeometry args={[0.115, 10, 10]} />
                    <meshStandardMaterial color={hairColor} roughness={0.85} />
                  </mesh>
                ))}
              </group>
            )}

            {hairStyle === 'girl' && (
              <group>
                <mesh position={[0, 0.12, -0.05]} scale={[1.1, 0.92, 1.08]}>
                  <sphereGeometry args={[0.34, 14, 12]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                {/* Soft wavy bob framing both cheeks */}
                {[-0.29, 0.29].map((sx, i) => (
                  <mesh key={i} position={[sx, -0.08, -0.02]} scale={[0.68, 1.35, 0.88]}>
                    <sphereGeometry args={[0.18, 10, 10]} />
                    <meshStandardMaterial color={hairColor} roughness={0.82} />
                  </mesh>
                ))}
                <mesh position={[0, -0.1, -0.22]} scale={[1.05, 1.15, 0.65]}>
                  <sphereGeometry args={[0.28, 12, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
              </group>
            )}

            {hairStyle === 'mom' && (
              <group>
                <mesh position={[0, 0.13, -0.05]} scale={[1.08, 0.9, 1.06]}>
                  <sphereGeometry args={[0.33, 14, 12]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
                {/* High warm bun */}
                <mesh position={[0, 0.36, -0.18]}>
                  <sphereGeometry args={[0.16, 12, 12]} />
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
              </group>
            )}

            {hairStyle === 'cap' && (
              <group position={[0, 0.16, 0]}>
                <mesh scale={[1.08, 0.72, 1.08]}>
                  <sphereGeometry args={[0.34, 14, 12]} />
                  <meshStandardMaterial color="#DC2626" roughness={0.72} />
                </mesh>
                <mesh position={[0, 0.02, 0.31]} rotation={[0.15, 0, 0]} scale={[1.0, 0.18, 0.75]}>
                  <cylinderGeometry args={[0.26, 0.28, 0.14, 14]} />
                  <meshStandardMaterial color="#B91C1C" roughness={0.72} />
                </mesh>
              </group>
            )}

            {hairStyle === 'baker' && (
              <group position={[0, 0.32, 0]}>
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.28, 0.26, 0.18, 14]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
                </mesh>
                <mesh position={[0, 0.16, 0]} scale={[1.1, 0.85, 1.05]}>
                  <sphereGeometry args={[0.33, 14, 12]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.88} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      )}

      {/* ===================== SHIMMERING PARTICLE DISAPPEARANCE BURST ===================== */}
      {disappearProgress > 0.01 && (
        <group>
          {motes.map((m, idx) => {
            const t = Math.min(1, disappearProgress);
            const px = m.x0 + m.vx * t;
            const py = m.y0 + m.vy * t;
            const pz = m.z0 + m.vz * t;
            const op = Math.max(0, 1 - t);
            return (
              <mesh key={idx} position={[px, py, pz]}>
                <sphereGeometry args={[m.r * (1 - t * 0.4), 8, 8]} />
                <meshBasicMaterial
                  color={m.alt ? disappearColor : '#FFFFFF'}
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
