import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../data/puebloTimestamps';
import { clamp01, seeded } from '../pueblo/palette';
import { StylizedCharacter } from './StylizedCharacter';
import { VillageTextures } from './textures';

interface Pueblo3DProSceneProps {
  frame: number;
  textures: VillageTextures;
}

const StylizedEmptyShoes: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  color: string;
}> = ({ position, rotationY = 0, scale = 1, color }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.45, 16]} />
      <meshBasicMaterial color="#0F172A" transparent opacity={0.3} />
    </mesh>
    {[-0.17, 0.17].map((sx, idx) => (
      <group key={idx} position={[sx, 0.09, idx === 0 ? 0.04 : -0.02]} rotation={[0, idx === 0 ? 0.14 : -0.14, 0]}>
        <mesh scale={[1, 0.72, 1.4]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.14, 0.15, 0.05, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, -0.04]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 12]} />
          <meshBasicMaterial color="#0B1120" />
        </mesh>
      </group>
    ))}
  </group>
);

export const Pueblo3DProScene: React.FC<Pueblo3DProSceneProps> = ({ frame, textures }) => {
  // 1. Scene 1 Hook
  const inS1 = frame < PUEBLO_SCENES.s1Hook.end + 10;
  const s1Disappear = clamp01(frame, PUEBLO_CUES.s1Disappear, PUEBLO_SCENES.s1Hook.end - 4, Easing.out(Easing.quad));
  const s1Shocked = frame >= 112;
  const s1Speaking = frame >= PUEBLO_CUES.s1WordHola && frame < 112;

  // 2. Scene 2 Protagonist + Notebook
  const inS2 = frame >= PUEBLO_SCENES.s2WorldRule.start && frame < PUEBLO_SCENES.s3Escalation.start;
  const s2ArmRaise = clamp01(frame, PUEBLO_SCENES.s2WorldRule.start + 20, PUEBLO_SCENES.s2WorldRule.start + 50);

  // 3A. Mom & Protagonist
  const inS3A = frame >= PUEBLO_SCENES.s3Escalation.start && frame < PUEBLO_CUES.s3ShoesCut;

  // 3B. Bakery & Empty Shoes
  const inS3B = frame >= PUEBLO_CUES.s3ShoesCut && frame < PUEBLO_SCENES.s4Tension.start;
  const s3PanDisappear = clamp01(frame, PUEBLO_CUES.s3WordPan + 26, PUEBLO_CUES.s3EmptyShoes + 24, Easing.out(Easing.quad));
  const showEmptyShoes = inS3B && s3PanDisappear > 0.1;

  // 4. Protagonist Alone on Bench
  const inS4 = frame >= PUEBLO_SCENES.s4Tension.start && frame < PUEBLO_SCENES.s5Climax.start;
  const passerbyX = interpolate(
    frame,
    [PUEBLO_SCENES.s4Tension.start, PUEBLO_SCENES.s4Tension.end],
    [-6.5, 6.5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 5. Girl crying + Protagonist approaches + Tears handwritten 3D notebook!
  const inS5 = frame >= PUEBLO_SCENES.s5Climax.start && frame < PUEBLO_SCENES.s6Twist.start;
  const walkToGirl = clamp01(frame, 1340, 1432, Easing.out(Easing.cubic));
  const protagS5X = interpolate(walkToGirl, [0, 1], [-2.8, -0.65]);
  const protagS5Z = interpolate(walkToGirl, [0, 1], [-2.2, -3.1]);
  const protagWalkingS5 = walkToGirl > 0.01 && walkToGirl < 0.99;

  const showHeroNotebook = frame >= PUEBLO_CUES.s5TearNotebook - 18 && frame < PUEBLO_SCENES.s6Twist.start;
  const tearT = clamp01(frame, PUEBLO_CUES.s5TearNotebook, PUEBLO_CUES.s5TearNotebook + 38, Easing.out(Easing.cubic));
  const loosePages = useMemo(
    () =>
      Array.from({ length: 10 }).map((_, i) => ({
        vx: (seeded(i * 3 + 1) - 0.5) * 1.4,
        vy: 0.4 + seeded(i * 5 + 2) * 1.0,
        vz: (seeded(i * 7 + 3) - 0.5) * 0.8,
        rx: seeded(i * 11) * 5,
        ry: seeded(i * 13) * 5,
      })),
    []
  );

  // 6 & 7. Te Quiero + Luminous Golden & Cyan Rising Bokeh Orbs
  const inS67 = frame >= PUEBLO_SCENES.s6Twist.start;
  const s6StepCloser = clamp01(frame, PUEBLO_CUES.s6TeQuiero + 20, PUEBLO_CUES.s6LightsMerge + 10, Easing.inOut(Easing.cubic));
  const s6Glow = clamp01(frame, PUEBLO_CUES.s6LightsMerge - 25, PUEBLO_CUES.s6LightsMerge + 12);
  const s6Dissolve = clamp01(frame, PUEBLO_CUES.s6LightsMerge + 6, PUEBLO_CUES.s6LightsMerge + 70, Easing.out(Easing.cubic));

  const protagS6X = interpolate(s6StepCloser, [0, 1], [-0.88, -0.44]);
  const girlS6X = interpolate(s6StepCloser, [0, 1], [0.88, 0.44]);

  const stardust = useMemo(
    () =>
      Array.from({ length: 100 }).map((_, i) => ({
        angle: seeded(i * 3 + 1) * Math.PI * 2,
        radius: 0.35 + seeded(i * 5 + 2) * 4.5,
        y0: 0.4 + seeded(i * 7 + 3) * 5.8,
        riseSpeed: 0.015 + seeded(i * 11 + 4) * 0.02,
        r: 0.045 + seeded(i * 17 + 6) * 0.085,
        isCyan: i % 2 === 0,
        delay: seeded(i * 19 + 7) * 24,
      })),
    []
  );

  const framesSinceMerge = Math.max(0, frame - (PUEBLO_CUES.s6LightsMerge + 4));

  return (
    <group>
      {/* ===================== 1. SCENE 1 HOOK ===================== */}
      {inS1 && (
        <group>
          <StylizedCharacter
            position={[-1.06, 0, 0.2]}
            rotationY={Math.PI / 2 - 0.18}
            shirtColor="#2563EB"
            pantsColor="#1E293B"
            hairColor="#3E2723"
            hairStyle="boy"
            expression={s1Shocked ? 'shocked' : s1Speaking ? 'speaking' : 'happy'}
            disappearProgress={s1Disappear}
            disappearColor="#FF4D4D"
            frame={frame}
          />
          <StylizedCharacter
            position={[1.06, 0, 0.2]}
            rotationY={-Math.PI / 2 + 0.18}
            shirtColor="#EA580C"
            pantsColor="#334155"
            hairColor="#4E342E"
            hairStyle="girl"
            expression={s1Shocked ? 'shocked' : s1Speaking ? 'speaking' : 'happy'}
            disappearProgress={s1Disappear}
            disappearColor="#FF4D4D"
            frame={frame}
          />
          {s1Shocked && s1Disappear < 0.85 && (
            <mesh position={[0, 1.45, 0.2]}>
              <torusGeometry args={[0.65 + s1Disappear * 2.5, 0.045, 12, 36]} />
              <meshBasicMaterial
                color="#FF4D4D"
                toneMapped={false}
                transparent
                opacity={0.85 * (1 - s1Disappear)}
              />
            </mesh>
          )}
        </group>
      )}

      {/* ===================== 2. SCENE 2 PROTAGONIST ===================== */}
      {inS2 && (
        <StylizedCharacter
          position={[-2.2, 0, -3.8]}
          rotationY={0.28}
          shirtColor="#2B6F8A"
          pantsColor="#2E435A"
          hairColor="#3B241A"
          hairStyle="boy"
          expression="neutral"
          hasNotebook
          armRaise={s2ArmRaise * 0.65}
          frame={frame}
        />
      )}

      {/* ===================== 3A. MOM & PROTAGONIST ===================== */}
      {inS3A && (
        <group>
          <StylizedCharacter
            position={[-4.2, 0, -0.2]}
            rotationY={Math.PI / 2 - 0.25}
            shirtColor="#8E4A73"
            pantsColor="#3F3B47"
            hairColor="#4E342E"
            hairStyle="mom"
            expression="speaking"
            hasNotebook
            armRaise={0.28 + 0.14 * Math.sin(frame * 0.12)}
            frame={frame}
          />
          <StylizedCharacter
            position={[-2.95, 0, -0.2]}
            rotationY={-Math.PI / 2 + 0.25}
            shirtColor="#2B6F8A"
            pantsColor="#2E435A"
            hairColor="#3B241A"
            hairStyle="boy"
            expression="neutral"
            hasNotebook
            frame={frame}
          />
        </group>
      )}

      {/* ===================== 3B. BAKERY: BAKER + KID -> EMPTY SNEAKERS ===================== */}
      {inS3B && (
        <group>
          <StylizedCharacter
            position={[6.05, 0, -2.85]}
            rotationY={-0.35}
            shirtColor="#F8FAFC"
            pantsColor="#334155"
            hairStyle="baker"
            hasNotebook={false}
            expression={
              frame >= PUEBLO_CUES.s3WordPan + 10
                ? 'shocked'
                : frame >= PUEBLO_CUES.s3WordPan - 6
                  ? 'speaking'
                  : 'happy'
            }
            disappearProgress={s3PanDisappear}
            disappearColor="#FF4D4D"
            frame={frame}
          />
          <StylizedCharacter
            position={[5.42, 0, -0.82]}
            rotationY={Math.PI - 0.35}
            scale={0.7}
            shirtColor="#F59E0B"
            pantsColor="#2563EB"
            shoeColor="#DC2626"
            hairStyle="cap"
            hasNotebook
            expression={
              frame >= PUEBLO_CUES.s3WordPan + 10
                ? 'shocked'
                : frame >= PUEBLO_CUES.s3WordPan - 6
                  ? 'speaking'
                  : 'happy'
            }
            disappearProgress={s3PanDisappear}
            disappearColor="#FF4D4D"
            frame={frame}
          />
          {showEmptyShoes && (
            <>
              <StylizedEmptyShoes position={[6.05, 0, -2.55]} rotationY={-0.35} scale={1.14} color="#784421" />
              <StylizedEmptyShoes position={[5.42, 0, -0.82]} rotationY={Math.PI - 0.35} scale={0.76} color="#DC2626" />
            </>
          )}
        </group>
      )}

      {/* ===================== 4. SILENCE ON BENCH ===================== */}
      {inS4 && (
        <group>
          <StylizedCharacter
            position={[0, 0, -3.5]}
            rotationY={0.12}
            shirtColor="#2B6F8A"
            pantsColor="#2E435A"
            hairColor="#3B241A"
            hairStyle="boy"
            expression="sad"
            isSitting
            hasNotebook
            frame={frame}
          />
          <StylizedCharacter
            position={[passerbyX, 0, -0.8]}
            rotationY={Math.PI / 2}
            shirtColor="#4F7A5A"
            pantsColor="#334155"
            hairStyle="boy"
            walkPhase={frame * 0.16}
            hasNotebook
            frame={frame}
          />
        </group>
      )}

      {/* ===================== 5. GIRL CRYING + HANDWRITTEN 3D NOTEBOOK TEAR ===================== */}
      {inS5 && (
        <group>
          <StylizedCharacter
            position={[0.45, 0, -3.5]}
            rotationY={-0.18}
            shirtColor="#E8796F"
            pantsColor="#2C3440"
            hairColor="#3E2723"
            hairStyle="girl"
            expression="sad"
            isSitting
            isCrying
            hasNotebook
            frame={frame}
          />
          <StylizedCharacter
            position={[protagS5X, 0, protagS5Z]}
            rotationY={showHeroNotebook ? 0 : 0.45}
            shirtColor="#2B6F8A"
            pantsColor="#2E435A"
            hairColor="#3B241A"
            hairStyle="boy"
            expression="neutral"
            hasNotebook={!showHeroNotebook}
            walkPhase={protagWalkingS5 ? frame * 0.22 : 0}
            armRaise={showHeroNotebook ? 0.9 : 0}
            frame={frame}
          />

          {/* Hero 3D Handwritten Notebook splitting cleanly in half */}
          {showHeroNotebook && (
            <group position={[protagS5X, 1.32, protagS5Z + 0.65]}>
              {/* Left Half */}
              <group
                position={[-0.22 - tearT * 0.62, -tearT * 0.46, tearT * 0.1]}
                rotation={[0, 0, tearT * 0.62]}
              >
                <mesh>
                  <boxGeometry args={[0.42, 0.56, 0.05]} />
                  <meshStandardMaterial color="#784421" roughness={0.78} />
                </mesh>
                <mesh position={[0.02, 0, 0.028]}>
                  <planeGeometry args={[0.36, 0.48]} />
                  <meshStandardMaterial map={textures.notebookPage} roughness={0.85} />
                </mesh>
              </group>
              {/* Right Half */}
              <group
                position={[0.22 + tearT * 0.62, -tearT * 0.5, tearT * 0.1]}
                rotation={[0, 0, -tearT * 0.68]}
              >
                <mesh>
                  <boxGeometry args={[0.42, 0.56, 0.05]} />
                  <meshStandardMaterial color="#784421" roughness={0.78} />
                </mesh>
                <mesh position={[-0.02, 0, 0.028]}>
                  <planeGeometry args={[0.36, 0.48]} />
                  <meshStandardMaterial map={textures.notebookPage} roughness={0.85} />
                </mesh>
              </group>
              {/* Fluttering handwritten torn pages */}
              {tearT > 0.02 &&
                loosePages.map((p, i) => (
                  <mesh
                    key={i}
                    position={[p.vx * tearT, p.vy * tearT - tearT * tearT * 0.6, p.vz * tearT]}
                    rotation={[p.rx * tearT, p.ry * tearT, tearT * 3]}
                  >
                    <planeGeometry args={[0.18, 0.24]} />
                    <meshStandardMaterial
                      map={textures.notebookPage}
                      side={2}
                      transparent
                      opacity={1 - tearT * 0.85}
                    />
                  </mesh>
                ))}
            </group>
          )}
        </group>
      )}

      {/* ===================== 6 & 7. TE QUIERO + RISING CYAN & GOLD STARDUST ===================== */}
      {inS67 && (
        <group>
          <StylizedCharacter
            position={[protagS6X, 0, -3.1]}
            rotationY={Math.PI / 2 - 0.3}
            shirtColor="#2B6F8A"
            pantsColor="#2E435A"
            hairColor="#3B241A"
            hairStyle="boy"
            expression={frame >= PUEBLO_CUES.s6TeQuiero ? 'happy' : 'speaking'}
            hasNotebook={false}
            glowColor="#00E5FF"
            glowIntensity={s6Glow * 1.1}
            disappearProgress={s6Dissolve}
            disappearColor="#00E5FF"
            frame={frame}
          />
          <StylizedCharacter
            position={[girlS6X, 0, -3.1]}
            rotationY={-Math.PI / 2 + 0.3}
            shirtColor="#E8796F"
            pantsColor="#2C3440"
            hairColor="#3E2723"
            hairStyle="girl"
            expression={frame >= 1690 ? 'happy' : 'neutral'}
            hasNotebook={false}
            glowColor="#FBBF24"
            glowIntensity={s6Glow * 1.1}
            disappearProgress={s6Dissolve}
            disappearColor="#FBBF24"
            frame={frame}
          />
          {s6Glow > 0.05 && (
            <>
              <pointLight position={[-0.8, 1.8, -2.5]} color="#00E5FF" intensity={4.8 * s6Glow} distance={10} />
              <pointLight position={[0.8, 1.8, -2.5]} color="#FBBF24" intensity={4.8 * s6Glow} distance={10} />
            </>
          )}
          {s6Dissolve > 0.01 &&
            stardust.map((p, idx) => {
              const age = Math.max(0, framesSinceMerge - p.delay);
              if (age <= 0) return null;
              const spread = Math.min(1, age / 38);
              const px = Math.cos(p.angle + age * 0.012) * p.radius * spread;
              const pz = -3.1 + Math.sin(p.angle + age * 0.012) * p.radius * spread * 0.7;
              const py = 0.4 + ((p.y0 + age * p.riseSpeed) % 7.2);
              const fadeIn = Math.min(1, age / 14);
              const color = p.isCyan ? '#00E5FF' : '#FBBF24';
              return (
                <mesh key={idx} position={[px, py, pz]}>
                  <sphereGeometry args={[p.r, 8, 8]} />
                  <meshBasicMaterial color={color} toneMapped={false} transparent opacity={fadeIn * 0.92} />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};
