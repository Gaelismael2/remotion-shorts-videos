import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing } from 'remotion';
import { COLORS, SCENES, clampProgress, smoothRange } from '../config/timeline';

interface TrapdoorAndDeskProps {
  frame: number;
  heatFactor: number;
}

export const TrapdoorAndDesk: React.FC<TrapdoorAndDeskProps> = ({
  frame,
  heatFactor,
}) => {
  // ---- Rug / Trapdoor opening animation ----
  // Scene 2: Opens 205 -> 260, stays open while desk descends, closes 375 -> 418
  // Scene 7: Slight corner lift/tilt 1495 -> 1540 to reveal blinking red button under rug
  const openIn = clampProgress(frame, 205, 260, Easing.out(Easing.cubic));
  const closeBack = clampProgress(frame, 375, 418, Easing.inOut(Easing.cubic));
  const scene2Angle = -1.62 * (openIn - closeBack); // swings upward/backward around back hinge z = -0.4

  const scene7Reveal = clampProgress(frame, 1495, 1540, Easing.out(Easing.cubic));
  const trapdoorRotationX =
    frame >= SCENES.s7Outro.start ? -0.34 * scene7Reveal : scene2Angle;

  // ---- Hydraulic Piston & Gaming Desk Descent ----
  // Scene 1: desk sits tucked inside hatch just below rug OR starts flush on floor level at start of Scene 2
  // Let's have the desk platform sit cleanly at floor level once trapdoor opens, then descend into bunker:
  // Before frame 205 (Scene 1): desk is hidden below closed floor (inside bunker) OR smoothly rises?
  // Re-reading user spec for Scene 2:
  // "Un tapete se abre como trampilla y un escritorio gamer desciende por un pistón central hacia una habitación subterránea."
  // So at frame 180-250 the desk sits flush at upper-floor hatch level (ready to descend) as the trapdoor opens,
  // and from frame 245 -> 385 the central hydraulic piston smoothly lowers it down to the bunker floor!
  // During Scene 1 (frames 0-180), wait: should the desk be visible on top of the rug in Scene 1?
  // No! Scene 1 says: "Muestra un diorama 3D de un cuarto sencillo (piso, puerta, cama) con un mini monitor debajo de la cama."
  // So in Scene 1 the rug is closed and clean, and as the rug flips open at 205-250, the desk platform reveals/emerges at y = -0.25 and smoothly descends from y = -0.25 down to y = -4.16!
  const deskFadeIn = clampProgress(frame, 200, 232, Easing.out(Easing.quad));
  const descentProgress = clampProgress(frame, 248, 382, Easing.inOut(Easing.cubic));
  const deskBaseY = smoothRange(
    frame,
    [248, 382],
    [-0.45, -4.16],
    Easing.inOut(Easing.cubic)
  );

  // Piston geometry connects bunker floor (-4.2) up to desk platform underside (deskBaseY)
  const bunkerFloorY = -4.18;
  const pistonSpan = Math.max(0.18, deskBaseY - bunkerFloorY);
  const outerCylinderHeight = Math.min(2.05, pistonSpan + 0.05);
  const pistonRodHeight = Math.max(0.1, pistonSpan);

  // Screen & PC RGB lighting shifts red in Scene 3 (heat) and crisp cyan when cooled / Ethernet connected
  const isEthernetConnected = frame >= 1365;
  const isWifiBlocked =
    frame >= SCENES.s5WifiBlocked.start && frame < 1365;

  const pcGlowColor = useMemo(() => {
    if (isWifiBlocked) {
      return new THREE.Color(COLORS.problem);
    }
    const cyan = new THREE.Color(COLORS.solution);
    const red = new THREE.Color(COLORS.problem);
    return cyan.clone().lerp(red, heatFactor);
  }, [heatFactor, isWifiBlocked]);

  const screenAccentColor = isWifiBlocked
    ? COLORS.problem
    : heatFactor > 0.35
      ? COLORS.problem
      : COLORS.solution;

  // Scene 7 blinking red button under rug
  const buttonVisible = frame >= 1490;
  const buttonBlink =
    buttonVisible ? 0.5 + 0.5 * Math.sin((frame - 1490) * 0.38) : 0;

  return (
    <group>
      {/* ===================== HINGED RUG / TRAPDOOR ===================== */}
      {/* Hinge pivot along back edge of cutout: x = 0.4, y = 0.02, z = -0.4 */}
      <group position={[0.4, 0.02, -0.4]} rotation={[trapdoorRotationX, 0, 0]}>
        {/* Reinforced steel trapdoor underside */}
        <mesh position={[0, -0.025, 0.8]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 0.05, 1.58]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.6} metalness={0.45} />
        </mesh>
        {/* Top decorative matte rug */}
        <mesh position={[0, 0.015, 0.8]} castShadow receiveShadow>
          <boxGeometry args={[2.14, 0.035, 1.74]} />
          <meshStandardMaterial color={COLORS.structDark} roughness={0.94} />
        </mesh>
        {/* Geometric rug border accent */}
        <mesh position={[0, 0.035, 0.8]}>
          <boxGeometry args={[1.82, 0.006, 1.42]} />
          <meshStandardMaterial color={COLORS.structMid} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.038, 0.8]}>
          <boxGeometry args={[1.64, 0.006, 1.24]} />
          <meshStandardMaterial color={COLORS.structDark} roughness={0.92} />
        </mesh>
        {/* Mechanical hinge knuckles */}
        {[-0.65, 0.65].map((hx, idx) => (
          <mesh key={idx} position={[hx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.22, 12]} />
            <meshStandardMaterial color="#64748B" roughness={0.4} metalness={0.7} />
          </mesh>
        ))}
      </group>

      {/* ===================== HIDDEN BLINKING RED BUTTON UNDER RUG (SCENE 7) ===================== */}
      {buttonVisible && (
        <group position={[1.05, 0.03, 0.92]}>
          {/* Recessed button housing bezel */}
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.19, 0.22, 0.06, 24]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.4} metalness={0.6} />
          </mesh>
          {/* Glowing red dome button */}
          <mesh position={[0, 0.075, 0]}>
            <cylinderGeometry args={[0.13, 0.145, 0.07, 24]} />
            <meshStandardMaterial
              color={COLORS.problem}
              emissive={COLORS.problem}
              emissiveIntensity={0.45 + buttonBlink * 0.85}
              toneMapped={false}
              roughness={0.22}
            />
          </mesh>
          {/* Pulsing halo ring around button */}
          <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.21, 0.28 + buttonBlink * 0.14, 32]} />
            <meshBasicMaterial
              color={COLORS.problem}
              toneMapped={false}
              transparent
              opacity={0.35 + buttonBlink * 0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
          <pointLight
            position={[0, 0.35, 0]}
            color={COLORS.problem}
            intensity={0.8 + buttonBlink * 2.4}
            distance={3.2}
          />
        </group>
      )}

      {/* ===================== CENTRAL HYDRAULIC PISTON + GAMING DESK ===================== */}
      {deskFadeIn > 0.01 && (
        <group position={[0.4, 0, 0.38]} scale={[deskFadeIn, deskFadeIn, deskFadeIn]}>
          {/* Piston floor anchor flange */}
          <mesh position={[0, bunkerFloorY + 0.04, 0]} receiveShadow>
            <cylinderGeometry args={[0.42, 0.48, 0.08, 24]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.5} metalness={0.55} />
          </mesh>

          {/* Outer Hydraulic Cylinder Sleeve */}
          <mesh position={[0, bunkerFloorY + outerCylinderHeight / 2, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.24, outerCylinderHeight, 24]} />
            <meshStandardMaterial color={COLORS.structMid} roughness={0.42} metalness={0.6} />
          </mesh>

          {/* Hydraulic Glowing Cyan Collar Ring */}
          <mesh position={[0, bunkerFloorY + outerCylinderHeight, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.06, 24]} />
            <meshStandardMaterial
              color={COLORS.solution}
              emissive={COLORS.solution}
              emissiveIntensity={descentProgress > 0.01 && descentProgress < 0.99 ? 2.0 : 0.65}
            />
          </mesh>

          {/* Inner Chrome Piston Rod */}
          <mesh position={[0, bunkerFloorY + pistonRodHeight / 2, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, pistonRodHeight, 20]} />
            <meshStandardMaterial color={COLORS.structLight} roughness={0.22} metalness={0.85} />
          </mesh>

          {/* ---- Moving Gaming Setup Platform ---- */}
          <group position={[0, deskBaseY, 0]}>
            {/* Platform base deck */}
            <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.92, 0.08, 1.32]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.65} metalness={0.35} />
            </mesh>
            {/* Cyan platform edge strip */}
            <mesh position={[0, 0.04, 0.665]}>
              <boxGeometry args={[1.88, 0.028, 0.015]} />
              <meshStandardMaterial
                color={pcGlowColor}
                emissive={pcGlowColor}
                emissiveIntensity={1.2}
              />
            </mesh>

            {/* Desk Legs */}
            <mesh position={[-0.78, 0.42, -0.15]} castShadow>
              <boxGeometry args={[0.08, 0.72, 0.68]} />
              <meshStandardMaterial color={COLORS.structDark} roughness={0.65} />
            </mesh>
            <mesh position={[0.78, 0.42, -0.15]} castShadow>
              <boxGeometry args={[0.08, 0.72, 0.68]} />
              <meshStandardMaterial color={COLORS.structDark} roughness={0.65} />
            </mesh>

            {/* Desk Tabletop */}
            <mesh position={[0, 0.8, -0.15]} castShadow receiveShadow>
              <boxGeometry args={[1.76, 0.07, 0.82]} />
              <meshStandardMaterial color={COLORS.structDark} roughness={0.5} metalness={0.2} />
            </mesh>
            {/* Desk back glowing LED trim */}
            <mesh position={[0, 0.8, -0.565]}>
              <boxGeometry args={[1.74, 0.03, 0.02]} />
              <meshStandardMaterial
                color={pcGlowColor}
                emissive={pcGlowColor}
                emissiveIntensity={1.5}
              />
            </mesh>

            {/* Ultrawide Gaming Monitor */}
            <group position={[-0.16, 0.84, -0.34]}>
              {/* Stand */}
              <mesh position={[0, 0.14, -0.06]}>
                <boxGeometry args={[0.1, 0.28, 0.06]} />
                <meshStandardMaterial color={COLORS.structMid} roughness={0.45} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0.015, -0.02]}>
                <boxGeometry args={[0.38, 0.03, 0.22]} />
                <meshStandardMaterial color={COLORS.structMid} roughness={0.5} />
              </mesh>
              {/* Main monitor housing */}
              <mesh position={[0, 0.4, 0]} castShadow>
                <boxGeometry args={[1.08, 0.5, 0.05]} />
                <meshStandardMaterial color="#0F172A" roughness={0.35} metalness={0.35} />
              </mesh>
              {/* Display glow screen */}
              <mesh position={[0, 0.4, 0.028]}>
                <planeGeometry args={[1.0, 0.43]} />
                <meshStandardMaterial
                  color="#0B1320"
                  emissive={screenAccentColor}
                  emissiveIntensity={isEthernetConnected ? 0.55 : 0.35 + heatFactor * 0.4}
                  roughness={0.2}
                />
              </mesh>
              {/* Crisp UI telemetry bars on the monitor screen */}
              <mesh position={[-0.24, 0.47, 0.032]}>
                <planeGeometry args={[0.38, 0.055]} />
                <meshBasicMaterial color={screenAccentColor} />
              </mesh>
              <mesh position={[-0.12, 0.37, 0.032]}>
                <planeGeometry args={[0.62, 0.035]} />
                <meshBasicMaterial color={COLORS.structLight} transparent opacity={0.85} />
              </mesh>
              <mesh position={[-0.2, 0.29, 0.032]}>
                <planeGeometry args={[0.46, 0.03]} />
                <meshBasicMaterial color={screenAccentColor} transparent opacity={0.75} />
              </mesh>
            </group>

            {/* Gaming PC Tower (Right side of desk — Ethernet cable plugs into its back/top!) */}
            <group position={[0.62, 1.12, -0.22]}>
              <mesh castShadow>
                <boxGeometry args={[0.34, 0.58, 0.54]} />
                <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.35} />
              </mesh>
              {/* Front tempered-glass LED intake fans */}
              {[-0.16, 0.0, 0.16].map((fy, idx) => (
                <mesh key={idx} position={[0, fy, 0.275]}>
                  <torusGeometry args={[0.065, 0.014, 10, 20]} />
                  <meshStandardMaterial
                    color={pcGlowColor}
                    emissive={pcGlowColor}
                    emissiveIntensity={1.6 + heatFactor * 1.2}
                  />
                </mesh>
              ))}
              {/* Side internal GPU glow strip */}
              <mesh position={[-0.173, -0.02, 0.02]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[0.32, 0.05]} />
                <meshStandardMaterial
                  color={pcGlowColor}
                  emissive={pcGlowColor}
                  emissiveIntensity={1.8 + heatFactor * 1.0}
                />
              </mesh>
            </group>

            {/* Mousepad, Keyboard & Mouse */}
            <mesh position={[-0.16, 0.84, 0.06]}>
              <boxGeometry args={[0.88, 0.012, 0.34]} />
              <meshStandardMaterial color="#0F172A" roughness={0.9} />
            </mesh>
            <mesh position={[-0.24, 0.858, 0.06]}>
              <boxGeometry args={[0.48, 0.024, 0.16]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.6} />
            </mesh>
            <mesh position={[-0.24, 0.872, 0.06]}>
              <boxGeometry args={[0.44, 0.008, 0.12]} />
              <meshStandardMaterial
                color={pcGlowColor}
                emissive={pcGlowColor}
                emissiveIntensity={0.8}
              />
            </mesh>
            <mesh position={[0.14, 0.858, 0.08]}>
              <boxGeometry args={[0.09, 0.026, 0.14]} />
              <meshStandardMaterial color={COLORS.structMid} roughness={0.5} />
            </mesh>

            {/* Compact Gaming Chair / Stool on platform */}
            <group position={[-0.14, 0.08, 0.44]}>
              <mesh position={[0, 0.18, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 0.34, 12]} />
                <meshStandardMaterial color={COLORS.structMid} metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.04, 0]}>
                <cylinderGeometry args={[0.28, 0.28, 0.05, 16]} />
                <meshStandardMaterial color={COLORS.structDark} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.38, 0]} castShadow>
                <boxGeometry args={[0.48, 0.09, 0.46]} />
                <meshStandardMaterial color={COLORS.structDark} roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.72, 0.2]} castShadow>
                <boxGeometry args={[0.46, 0.66, 0.09]} />
                <meshStandardMaterial color={COLORS.structDark} roughness={0.85} />
              </mesh>
              {/* Chair backrest accent stripe */}
              <mesh position={[0, 0.74, 0.15]}>
                <boxGeometry args={[0.12, 0.48, 0.02]} />
                <meshStandardMaterial
                  color={pcGlowColor}
                  emissive={pcGlowColor}
                  emissiveIntensity={0.65}
                />
              </mesh>
            </group>
          </group>
        </group>
      )}
    </group>
  );
};
