import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';

interface CameraKeyframe {
  frame: number;
  position: [number, number, number];
  target: [number, number, number];
}

// Tuned for vertical 9:16 framing (FOV 38) so the full diorama sits cleanly
// between the top label zone and bottom subtitle safe zone.
const KEYFRAMES: CameraKeyframe[] = [
  // Scene 1 [0 - 180]: Elevated 3/4 view of bedroom, full bed + mini monitor + full door
  { frame: 0, position: [5.2, 4.7, 11.4], target: [0.05, 1.0, -0.35] },
  { frame: 180, position: [4.5, 4.1, 10.6], target: [0.1, 0.9, -0.35] },

  // Scene 2 [180 - 420]: Descend into underground cutaway as trapdoor opens & piston lowers
  { frame: 255, position: [2.2, 0.35, 12.2], target: [0.15, -1.05, -0.15] },
  { frame: 420, position: [0.7, -1.35, 10.8], target: [0.15, -2.0, 0.0] },

  // Scene 3 [420 - 690]: Push closer into sealed bunker as heat rises and traps at ceiling
  { frame: 520, position: [0.35, -1.9, 8.2], target: [0.2, -2.25, -0.05] },
  { frame: 690, position: [-0.3, -1.85, 8.5], target: [0.15, -2.2, -0.05] },

  // Scene 4 [690 - 960]: Pull back to show full vertical ventilation pipes (bunker to surface)
  { frame: 760, position: [0.0, -0.65, 13.4], target: [0.0, -0.9, -0.45] },
  { frame: 960, position: [0.35, -0.5, 13.2], target: [0.0, -0.85, -0.45] },

  // Scene 5 [960 - 1230]: Rise slightly to show router in bedroom + concrete slab blocking Wi-Fi
  { frame: 1035, position: [1.5, 1.45, 11.6], target: [0.0, -0.3, -0.75] },
  { frame: 1230, position: [0.9, 1.25, 11.6], target: [-0.1, -0.4, -0.75] },

  // Scene 6 [1230 - 1470]: Frame full Ethernet path from router -> left vent pipe -> bunker PC
  { frame: 1300, position: [-0.45, 0.15, 12.6], target: [-0.25, -1.05, -0.65] },
  { frame: 1470, position: [0.35, -0.55, 12.4], target: [0.0, -1.35, -0.4] },

  // Scene 7 [1470 - 1650]: Slow cinematic zoom-out showing complete cutaway + red button under rug
  { frame: 1535, position: [1.3, 0.35, 14.2], target: [0.0, -0.95, -0.35] },
  { frame: 1650, position: [2.2, 0.85, 16.8], target: [0.0, -1.0, -0.35] },
];

const lerpVec3 = (
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();

  useLayoutEffect(() => {
    let segIdx = KEYFRAMES.length - 2;
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (frame >= KEYFRAMES[i].frame && frame <= KEYFRAMES[i + 1].frame) {
        segIdx = i;
        break;
      }
    }

    const kfA = KEYFRAMES[segIdx];
    const kfB = KEYFRAMES[segIdx + 1];

    const rawT =
      kfB.frame === kfA.frame
        ? 0
        : interpolate(frame, [kfA.frame, kfB.frame], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.cubic),
          });

    const pos = lerpVec3(kfA.position, kfB.position, rawT);
    const tgt = lerpVec3(kfA.target, kfB.target, rawT);

    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(new THREE.Vector3(tgt[0], tgt[1], tgt[2]));
    camera.updateProjectionMatrix();
  }, [camera, frame]);

  return null;
};
