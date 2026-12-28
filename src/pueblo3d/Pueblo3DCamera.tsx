import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import { PUEBLO_CONFIG, PUEBLO_CUES, PUEBLO_SCENES } from '../data/puebloTimestamps';

interface ShotDef {
  start: number;
  end: number;
  fromPos: [number, number, number];
  toPos: [number, number, number];
  fromTarget: [number, number, number];
  toTarget: [number, number, number];
}

// Brisk TikTok storytelling multi-shot camera choreography (clean cuts between beats + smooth push-ins)
const SHOTS: ShotDef[] = [
  // Shot 1: Town street hook (both full townsfolk + colorful houses + red HOLA)
  {
    start: PUEBLO_SCENES.s1Hook.start,
    end: PUEBLO_SCENES.s1Hook.end,
    fromPos: [0.35, 2.05, 8.0],
    toPos: [0.0, 1.82, 6.9],
    fromTarget: [0.0, 1.25, 0.2],
    toTarget: [0.0, 1.2, 0.2],
  },
  // Shot 2A: Protagonist with notebook hanging on neck (clear below top HUD)
  {
    start: PUEBLO_SCENES.s2WorldRule.start,
    end: 368,
    fromPos: [-1.35, 1.85, 0.8],
    toPos: [-1.7, 1.72, -0.15],
    fromTarget: [-2.2, 1.2, -3.8],
    toTarget: [-2.2, 1.15, -3.8],
  },
  // Shot 2B: Dramatic low angle of town loudspeaker broadcasting waves
  {
    start: 368,
    end: PUEBLO_SCENES.s2WorldRule.end,
    fromPos: [2.5, 2.2, -1.2],
    toPos: [1.4, 2.75, -1.9],
    fromTarget: [0.0, 5.3, -6.8],
    toTarget: [0.0, 5.65, -6.8],
  },
  // Shot 3A: Mom & protagonist near colorful houses & flower planter ("crepúsculo", "bruma")
  {
    start: PUEBLO_SCENES.s3Escalation.start,
    end: PUEBLO_CUES.s3ShoesCut,
    fromPos: [-3.4, 1.88, 5.2],
    toPos: [-3.65, 1.75, 4.1],
    fromTarget: [-3.6, 1.25, -0.2],
    toTarget: [-3.6, 1.2, -0.2],
  },
  // Shot 3B: Red-and-white striped bakery stall ("PAN") -> both empty pairs of 3D shoes!
  {
    start: PUEBLO_CUES.s3ShoesCut,
    end: PUEBLO_SCENES.s3Escalation.end,
    fromPos: [3.2, 2.5, 4.3],
    toPos: [3.85, 1.95, 2.7],
    fromTarget: [5.8, 1.45, -1.75],
    toTarget: [5.75, 0.72, -1.5],
  },
  // Shot 4: Protagonist sitting alone in silence on plaza bench ("90 días en silencio")
  {
    start: PUEBLO_SCENES.s4Tension.start,
    end: PUEBLO_SCENES.s4Tension.end,
    fromPos: [1.9, 1.78, 1.3],
    toPos: [0.75, 1.56, 0.35],
    fromTarget: [0.0, 1.15, -3.5],
    toTarget: [0.0, 1.12, -3.5],
  },
  // Shot 5A: Girl crying on plaza bench, protagonist walks over to her
  {
    start: PUEBLO_SCENES.s5Climax.start,
    end: PUEBLO_CUES.s5LoudspeakerRed - 4,
    fromPos: [0.35, 1.72, 1.2],
    toPos: [-0.1, 1.58, 0.25],
    fromTarget: [0.2, 1.1, -3.4],
    toTarget: [-0.05, 1.12, -3.3],
  },
  // Shot 5B: Whip-cut up to the loudspeaker igniting blazing red
  {
    start: PUEBLO_CUES.s5LoudspeakerRed - 4,
    end: PUEBLO_CUES.s5TearNotebook - 10,
    fromPos: [1.85, 2.4, -1.7],
    toPos: [0.95, 3.25, -2.6],
    fromTarget: [0.0, 5.65, -6.8],
    toTarget: [0.0, 5.85, -6.8],
  },
  // Shot 5C: Hero framing on protagonist cleanly splitting his 3D notebook in half!
  {
    start: PUEBLO_CUES.s5TearNotebook - 10,
    end: PUEBLO_SCENES.s5Climax.end,
    fromPos: [-0.65, 1.62, 0.75],
    toPos: [-0.65, 1.55, 0.25],
    fromTarget: [-0.65, 1.28, -3.1],
    toTarget: [-0.65, 1.25, -3.1],
  },
  // Shot 6: Warm golden-cyan sunset — protagonist & girl face each other, "TE QUIERO", dissolve into rising lights
  {
    start: PUEBLO_SCENES.s6Twist.start,
    end: PUEBLO_SCENES.s6Twist.end,
    fromPos: [0.0, 1.68, 1.65],
    toPos: [0.0, 2.35, 3.85],
    fromTarget: [0.0, 1.32, -3.1],
    toTarget: [0.0, 2.35, -3.1],
  },
  // Shot 7: Peaceful twilight crane-up over town plaza with rising cyan & golden stardust
  {
    start: PUEBLO_SCENES.s7Ending.start,
    end: PUEBLO_CONFIG.durationInFrames,
    fromPos: [0.0, 2.6, 3.8],
    toPos: [1.6, 4.8, 8.0],
    fromTarget: [0.0, 2.8, -4.2],
    toTarget: [0.0, 3.6, -4.8],
  },
];

const lerp3 = (
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export const Pueblo3DCamera: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();

  useLayoutEffect(() => {
    const shot =
      SHOTS.find((s) => frame >= s.start && frame < s.end) ?? SHOTS[SHOTS.length - 1];
    const t = interpolate(frame, [shot.start, shot.end], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });

    const pos = lerp3(shot.fromPos, shot.toPos, t);
    const tgt = lerp3(shot.fromTarget, shot.toTarget, t);

    // Subtle dramatic shake right when HOLA explodes (f=148) or notebook tears (f=1507)
    const shake1 =
      frame >= PUEBLO_CUES.s1Disappear && frame < PUEBLO_CUES.s1Disappear + 14
        ? (1 - (frame - PUEBLO_CUES.s1Disappear) / 14) * 0.14
        : 0;
    const shake2 =
      frame >= PUEBLO_CUES.s5TearNotebook && frame < PUEBLO_CUES.s5TearNotebook + 12
        ? (1 - (frame - PUEBLO_CUES.s5TearNotebook) / 12) * 0.12
        : 0;
    const shake = shake1 + shake2;
    const sx = shake * Math.sin(frame * 2.7);
    const sy = shake * Math.cos(frame * 3.1);

    camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    camera.lookAt(new THREE.Vector3(tgt[0], tgt[1], tgt[2]));
    camera.updateProjectionMatrix();
  }, [camera, frame]);

  return null;
};
