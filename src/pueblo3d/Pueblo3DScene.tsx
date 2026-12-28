import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import { PUEBLO_CUES, PUEBLO_SCENES } from '../data/puebloTimestamps';
import { clamp01, seeded } from '../pueblo/palette';
import { BlockyCharacter } from './BlockyCharacter';

interface Pueblo3DSceneProps {
  frame: number;
}

const EmptyShoes3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  color?: string;
}> = ({ position, rotationY = 0, scale = 1, color = '#1E293B' }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
    {/* Contact shadow */}
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.45, 14]} />
      <meshBasicMaterial color="#0F172A" transparent opacity={0.32} />
    </mesh>
    {/* Left empty shoe */}
    <group position={[-0.18, 0.09, 0.04]} rotation={[0, 0.12, 0]}>
      <mesh>
        <boxGeometry args={[0.28, 0.16, 0.44]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.085, -0.05]}>
        <boxGeometry args={[0.18, 0.02, 0.2]} />
        <meshStandardMaterial color="#090D16" roughness={0.95} />
      </mesh>
    </group>
    {/* Right empty shoe */}
    <group position={[0.18, 0.09, -0.02]} rotation={[0, -0.15, 0]}>
      <mesh>
        <boxGeometry args={[0.28, 0.16, 0.44]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.085, -0.05]}>
        <boxGeometry args={[0.18, 0.02, 0.2]} />
        <meshStandardMaterial color="#090D16" roughness={0.95} />
      </mesh>
    </group>
  </group>
);

export const Pueblo3DScene: React.FC<Pueblo3DSceneProps> = ({ frame }) => {
  // ===================== SCENE 1 [0 - 192]: TWO TOWNSFOLK ON STREET =====================
  const inS1 = frame < PUEBLO_SCENES.s1Hook.end + 10;
  const s1Disappear = clamp01(frame, PUEBLO_CUES.s1Disappear, PUEBLO_SCENES.s1Hook.end - 4, Easing.out(Easing.quad));
  const s1Shocked = frame >= 112;
  const s1Speaking = frame >= PUEBLO_CUES.s1WordHola && frame < 112;

  // ===================== SCENE 2 [192 - 508]: PROTAGONIST + NOTEBOOK =====================
  const inS2 = frame >= PUEBLO_SCENES.s2WorldRule.start && frame < PUEBLO_SCENES.s3Escalation.start;
  const s2ArmRaise = clamp01(frame, PUEBLO_SCENES.s2WorldRule.start + 20, PUEBLO_SCENES.s2WorldRule.start + 50);

  // ===================== SCENE 3A [508 - 765]: MOM + PROTAGONIST =====================
  const inS3A = frame >= PUEBLO_SCENES.s3Escalation.start && frame < PUEBLO_CUES.s3ShoesCut;

  // ===================== SCENE 3B [765 - 938]: BAKER + KID AT STRIPED BAKERY STALL =====================
  const inS3B = frame >= PUEBLO_CUES.s3ShoesCut && frame < PUEBLO_SCENES.s4Tension.start;
  const s3PanDisappear = clamp01(frame, PUEBLO_CUES.s3WordPan + 26, PUEBLO_CUES.s3EmptyShoes + 24, Easing.out(Easing.quad));
  const showEmptyShoes = inS3B && s3PanDisappear > 0.1;

  // ===================== SCENE 4 [938 - 1240]: PROTAGONIST ALONE ON BENCH =====================
  const inS4 = frame >= PUEBLO_SCENES.s4Tension.start && frame < PUEBLO_SCENES.s5Climax.start;
  const passerbyX = interpolate(
    frame,
    [PUEBLO_SCENES.s4Tension.start, PUEBLO_SCENES.s4Tension.end],
    [-6.5, 6.5],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ===================== SCENE 5 [1240 - 1556]: GIRL CRYING + PROTAGONIST TEARS NOTEBOOK =====================
  const inS5 = frame >= PUEBLO_SCENES.s5Climax.start && frame < PUEBLO_SCENES.s6Twist.start;
  const walkToGirl = clamp01(frame, 1340, 1432, Easing.out(Easing.cubic));
  const protagS5X = interpolate(walkToGirl, [0, 1], [-2.8, -0.65]);
  const protagS5Z = interpolate(walkToGirl, [0, 1], [-2.2, -3.1]);
  const protagWalkingS5 = walkToGirl > 0.01 && walkToGirl < 0.99;

  // 3D Notebook tear right at f=1507 ("y rompí mi libreta")
  const showHeroNotebook = frame >= PUEBLO_CUES.s5TearNotebook - 18 && frame < PUEBLO_SCENES.s6Twist.start;
  const tearT = clamp01(frame, PUEBLO_CUES.s5TearNotebook, PUEBLO_CUES.s5TearNotebook + 38, Easing.out(Easing.cubic));
  const loosePages = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => ({
        vx: (seeded(i * 3 + 1) - 0.5) * 1.4,
        vy: 0.4 + seeded(i * 5 + 2) * 1.0,
        vz: (seeded(i * 7 + 3) - 0.5) * 0.8,
        rx: seeded(i * 11) * 5,
        ry: seeded(i * 13) * 5,
      })),
    []
  );

  // ===================== SCENE 6 & 7 [1556 - 2100]: TE QUIERO + MERGE INTO RISING GOLDEN/CYAN CUBES =====================
  const inS67 = frame >= PUEBLO_SCENES.s6Twist.start;
  const s6StepCloser = clamp01(frame, PUEBLO_CUES.s6TeQuiero + 20, PUEBLO_CUES.s6LightsMerge + 10, Easing.inOut(Easing.cubic));
  const s6Glow = clamp01(frame, PUEBLO_CUES.s6LightsMerge - 25, PUEBLO_CUES.s6LightsMerge + 12);
  const s6Dissolve = clamp01(frame, PUEBLO_CUES.s6LightsMerge + 6, PUEBLO_CUES.s6LightsMerge + 70, Easing.out(Easing.cubic));

  const protagS6X = interpolate(s6StepCloser, [0, 1], [-0.88, -0.46]);
  const girlS6X = interpolate(s6StepCloser, [0, 1], [0.88, 0.46]);

  // 96 luminous cyan & golden 3D voxel stardust cubes spiraling up through Scene 6 & 7!
  const stardust = useMemo(
    () =>
      Array.from({ length: 96 }).map((_, i) => ({
        angle: seeded(i * 3 + 1) * Math.PI * 2,
        radius: 0.4 + seeded(i * 5 + 2) * 4.4,
        y0: 0.4 + seeded(i * 7 + 3) * 5.8,
        riseSpeed: 0.015 + seeded(i * 11 + 4) * 0.02,
        spin: 0.03 + seeded(i * 13 + 5) * 0.05,
        size: 0.08 + seeded(i * 17 + 6) * 0.14,
        isCyan: i % 2 === 0,
        delay: seeded(i * 19 + 7) * 24,
      })),
    []
  );

  const framesSinceMerge = Math.max(0, frame - (PUEBLO_CUES.s6LightsMerge + 4));

  return (
    <group>
      {/* ===================== 1. SCENE 1 HOOK CHARACTERS ===================== */}
      {inS1 && (
        <group>
          <BlockyCharacter
            position={[-1.08, 0, 0.2]}
            rotationY={Math.PI / 2 - 0.18}
            shirtColor="#3B82F6"
            pantsColor="#1E293B"
            hairColor="#2B1B12"
            expression={s1Shocked ? 'shocked' : s1Speaking ? 'speaking' : 'happy'}
            disappearProgress={s1Disappear}
            disappearColor="#FF4D4D"
            frame={frame}
          />
          <BlockyCharacter
            position={[1.08, 0, 0.2]}
            rotationY={-Math.PI / 2 + 0.18}
            shirtColor="#F97316"
            pantsColor="#334155"
            hairColor="#4A2C2A"
            hat="cap"
            expression={s1Shocked ? 'shocked' : s1Speaking ? 'speaking' : 'happy'}
            disappearProgress={s1Disappear}
            disappearColor="#FF4D4D"
            frame={frame}
          />
          {/* Red 3D shockwave ring on the street when "HOLA" flashes */}
          {s1Shocked && s1Disappear < 0.85 && (
            <mesh position={[0, 1.45, 0.2]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.7 + s1Disappear * 2.4, 0.05, 10, 32]} />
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

      {/* ===================== 2. SCENE 2 PROTAGONIST + NOTEBOOK ===================== */}
      {inS2 && (
        <BlockyCharacter
          position={[-2.2, 0, -3.8]}
          rotationY={0.28}
          shirtColor="#0EA5E9"
          pantsColor="#1E293B"
          hairColor="#1E1B18"
          expression="neutral"
          hasNotebook
          armRaise={s2ArmRaise * 0.65}
          frame={frame}
        />
      )}

      {/* ===================== 3A. SCENE 3A MOM & PROTAGONIST ===================== */}
      {inS3A && (
        <group>
          <BlockyCharacter
            position={[-4.2, 0, -0.2]}
            rotationY={Math.PI / 2 - 0.25}
            shirtColor="#A855F7"
            pantsColor="#312E81"
            hairColor="#3B2314"
            hat="momHair"
            expression="speaking"
            hasNotebook
            armRaise={0.3 + 0.15 * Math.sin(frame * 0.12)}
            frame={frame}
          />
          <BlockyCharacter
            position={[-2.95, 0, -0.2]}
            rotationY={-Math.PI / 2 + 0.25}
            shirtColor="#0EA5E9"
            pantsColor="#1E293B"
            hairColor="#1E1B18"
            expression="neutral"
            hasNotebook
            frame={frame}
          />
        </group>
      )}

      {/* ===================== 3B. SCENE 3B BAKERY STALL: BAKER + KID -> EMPTY SHOES ===================== */}
      {inS3B && (
        <group>
          {/* Baker behind the red-and-white striped counter */}
          <BlockyCharacter
            position={[6.05, 0, -2.85]}
            rotationY={-0.35}
            shirtColor="#F8FAFC"
            pantsColor="#334155"
            hat="baker"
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
          {/* Small kid in front of the bakery counter */}
          <BlockyCharacter
            position={[5.42, 0, -0.82]}
            rotationY={Math.PI - 0.35}
            scale={0.7}
            shirtColor="#FACC15"
            pantsColor="#2563EB"
            hat="cap"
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

          {/* Two pairs of empty 3D shoes left behind on the ground! */}
          {showEmptyShoes && (
            <>
              <EmptyShoes3D position={[6.05, 0, -2.55]} rotationY={-0.35} scale={1.12} color="#1E293B" />
              <EmptyShoes3D position={[5.42, 0, -0.82]} rotationY={Math.PI - 0.35} scale={0.74} color="#EF4444" />
            </>
          )}
        </group>
      )}

      {/* ===================== 4. SCENE 4 PROTAGONIST ALONE IN SILENCE ===================== */}
      {inS4 && (
        <group>
          <BlockyCharacter
            position={[0, 0, -3.5]}
            rotationY={0.12}
            shirtColor="#0EA5E9"
            pantsColor="#1E293B"
            hairColor="#1E1B18"
            expression="sad"
            isSitting
            hasNotebook
            frame={frame}
          />
          {/* Silent background townsfolk walking past without speaking */}
          <BlockyCharacter
            position={[passerbyX, 0, -0.8]}
            rotationY={Math.PI / 2}
            shirtColor="#10B981"
            pantsColor="#334155"
            walkPhase={frame * 0.16}
            hasNotebook
            frame={frame}
          />
        </group>
      )}

      {/* ===================== 5. SCENE 5 GIRL CRYING + PROTAGONIST TEARS 3D NOTEBOOK ===================== */}
      {inS5 && (
        <group>
          {/* Girl sitting & crying on plaza bench */}
          <BlockyCharacter
            position={[0.45, 0, -3.5]}
            rotationY={-0.18}
            shirtColor="#F472B6"
            pantsColor="#1E293B"
            hairColor="#3B2314"
            hat="longHair"
            expression="sad"
            isSitting
            isCrying
            hasNotebook
            frame={frame}
          />
          {/* Protagonist walking over, then tearing his 3D notebook */}
          <BlockyCharacter
            position={[protagS5X, 0, protagS5Z]}
            rotationY={showHeroNotebook ? 0 : 0.45}
            shirtColor="#0EA5E9"
            pantsColor="#1E293B"
            hairColor="#1E1B18"
            expression="neutral"
            hasNotebook={!showHeroNotebook}
            walkPhase={protagWalkingS5 ? frame * 0.22 : 0}
            armRaise={showHeroNotebook ? 0.9 : 0}
            frame={frame}
          />

          {/* Hero 3D Notebook splitting cleanly in half right on "y rompí mi libreta"! */}
          {showHeroNotebook && (
            <group position={[protagS5X, 1.32, protagS5Z + 0.62]}>
              {/* Left half */}
              <group
                position={[-0.22 - tearT * 0.65, -tearT * 0.48, tearT * 0.1]}
                rotation={[0, 0, tearT * 0.65]}
              >
                <mesh>
                  <boxGeometry args={[0.42, 0.56, 0.06]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.1, 0.035]}>
                  <boxGeometry args={[0.28, 0.04, 0.01]} />
                  <meshBasicMaterial color="#FF4D4D" toneMapped={false} />
                </mesh>
                <mesh position={[0, -0.05, 0.035]}>
                  <boxGeometry args={[0.28, 0.04, 0.01]} />
                  <meshBasicMaterial color="#FF4D4D" toneMapped={false} />
                </mesh>
              </group>

              {/* Right half */}
              <group
                position={[0.22 + tearT * 0.65, -tearT * 0.52, tearT * 0.1]}
                rotation={[0, 0, -tearT * 0.72]}
              >
                <mesh>
                  <boxGeometry args={[0.42, 0.56, 0.06]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.1, 0.035]}>
                  <boxGeometry args={[0.28, 0.04, 0.01]} />
                  <meshBasicMaterial color="#FF4D4D" toneMapped={false} />
                </mesh>
                <mesh position={[0, -0.05, 0.035]}>
                  <boxGeometry args={[0.28, 0.04, 0.01]} />
                  <meshBasicMaterial color="#FF4D4D" toneMapped={false} />
                </mesh>
              </group>

              {/* Fluttering 3D torn pages */}
              {tearT > 0.02 &&
                loosePages.map((p, i) => (
                  <mesh
                    key={i}
                    position={[p.vx * tearT, p.vy * tearT - tearT * tearT * 0.6, p.vz * tearT]}
                    rotation={[p.rx * tearT, p.ry * tearT, tearT * 3]}
                  >
                    <boxGeometry args={[0.16, 0.22, 0.01]} />
                    <meshBasicMaterial color="#FFFFFF" transparent opacity={1 - tearT * 0.85} />
                  </mesh>
                ))}
            </group>
          )}
        </group>
      )}

      {/* ===================== 6 & 7. TE QUIERO + DISSOLVE INTO RISING CYAN & GOLD 3D STARDUST ===================== */}
      {inS67 && (
        <group>
          {/* Protagonist glowing cyan */}
          <BlockyCharacter
            position={[protagS6X, 0, -3.1]}
            rotationY={Math.PI / 2 - 0.35}
            shirtColor="#0EA5E9"
            pantsColor="#1E293B"
            hairColor="#1E1B18"
            expression={frame >= PUEBLO_CUES.s6TeQuiero ? 'happy' : 'speaking'}
            hasNotebook={false}
            glowColor="#00E5FF"
            glowIntensity={s6Glow * 1.1}
            disappearProgress={s6Dissolve}
            disappearColor="#00E5FF"
            frame={frame}
          />
          {/* Girl glowing warm gold & smiling */}
          <BlockyCharacter
            position={[girlS6X, 0, -3.1]}
            rotationY={-Math.PI / 2 + 0.35}
            shirtColor="#F472B6"
            pantsColor="#1E293B"
            hairColor="#3B2314"
            hat="longHair"
            expression={frame >= 1690 ? 'happy' : 'neutral'}
            hasNotebook={false}
            glowColor="#FBBF24"
            glowIntensity={s6Glow * 1.1}
            disappearProgress={s6Dissolve}
            disappearColor="#FBBF24"
            frame={frame}
          />

          {/* Glowing cyan & golden point lights illuminating the plaza during merge */}
          {s6Glow > 0.05 && (
            <>
              <pointLight position={[-0.8, 1.8, -2.5]} color="#00E5FF" intensity={4.5 * s6Glow} distance={10} />
              <pointLight position={[0.8, 1.8, -2.5]} color="#FBBF24" intensity={4.5 * s6Glow} distance={10} />
            </>
          )}

          {/* 96 Glowing Cyan & Golden 3D Voxel Stardust Particles rising gracefully through Scene 6 & 7 */}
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
                <mesh
                  key={idx}
                  position={[px, py, pz]}
                  rotation={[age * p.spin, age * p.spin * 1.3, 0]}
                >
                  <boxGeometry args={[p.size, p.size, p.size]} />
                  <meshBasicMaterial
                    color={color}
                    toneMapped={false}
                    transparent
                    opacity={fadeIn * 0.92}
                  />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};
