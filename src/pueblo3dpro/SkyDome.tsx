import React, { useMemo } from 'react';
import * as THREE from 'three';
import { seeded } from '../pueblo/palette';

interface SkyDomeProps {
  sunsetT: number; // 0 = sunny blue day, 1 = starry golden-indigo twilight
  tensionCloudy: number; // 0..1 overcast slate tint in Scene 4
  frame: number;
}

const VERTEX_SHADER = `
varying vec3 vWorldPosition;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const FRAGMENT_SHADER = `
uniform vec3 topColor;
uniform vec3 midColor;
uniform vec3 bottomColor;
varying vec3 vWorldPosition;

void main() {
  float h = normalize(vWorldPosition).y;
  float t1 = smoothstep(-0.08, 0.25, h);
  float t2 = smoothstep(0.22, 0.82, h);
  vec3 col = mix(bottomColor, midColor, t1);
  col = mix(col, topColor, t2);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const SkyDome: React.FC<SkyDomeProps> = ({ sunsetT, tensionCloudy, frame }) => {
  const uniforms = useMemo(
    () => ({
      topColor: { value: new THREE.Color('#2B8AE8') },
      midColor: { value: new THREE.Color('#7FD1FF') },
      bottomColor: { value: new THREE.Color('#E8F6FF') },
    }),
    []
  );

  // Compute exact interpolated sky gradient for this frame
  const dayTop = new THREE.Color('#2577D8');
  const dayMid = new THREE.Color('#7AC8FA');
  const dayBot = new THREE.Color('#E4F4FF');

  const cloudTop = new THREE.Color('#5A718A');
  const cloudMid = new THREE.Color('#8BA0B4');
  const cloudBot = new THREE.Color('#C4D1DC');

  const duskTop = new THREE.Color('#0B132B');
  const duskMid = new THREE.Color('#2B366B');
  const duskBot = new THREE.Color('#F59E0B');

  uniforms.topColor.value
    .copy(dayTop)
    .lerp(cloudTop, tensionCloudy * 0.65)
    .lerp(duskTop, sunsetT);
  uniforms.midColor.value
    .copy(dayMid)
    .lerp(cloudMid, tensionCloudy * 0.65)
    .lerp(duskMid, sunsetT);
  uniforms.bottomColor.value
    .copy(dayBot)
    .lerp(cloudBot, tensionCloudy * 0.55)
    .lerp(duskBot, sunsetT);

  // Twinkling twilight stars emerging automatically during Scene 6 & 7
  const stars = useMemo(
    () =>
      Array.from({ length: 65 }).map((_, i) => {
        const theta = seeded(i * 3 + 1) * Math.PI * 2;
        const phi = 0.25 + seeded(i * 5 + 2) * 0.95;
        const r = 46;
        return {
          pos: [
            Math.cos(theta) * Math.cos(phi) * r,
            Math.sin(phi) * r,
            Math.sin(theta) * Math.cos(phi) * r,
          ] as [number, number, number],
          size: 0.12 + seeded(i * 7 + 3) * 0.16,
          phase: seeded(i * 11) * Math.PI * 2,
        };
      }),
    []
  );

  return (
    <group>
      <mesh>
        <sphereGeometry args={[54, 24, 18]} />
        <shaderMaterial
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Soft Glowing Sun descending into golden sunset */}
      <mesh position={[9, 16 - sunsetT * 9.5, -36]}>
        <sphereGeometry args={[2.8 + sunsetT * 1.4, 20, 20]} />
        <meshBasicMaterial color={sunsetT > 0.3 ? '#FBBF24' : '#FFF9D6'} toneMapped={false} />
      </mesh>
      <mesh position={[9, 16 - sunsetT * 9.5, -36.5]}>
        <circleGeometry args={[7.5 + sunsetT * 7, 28]} />
        <meshBasicMaterial
          color={sunsetT > 0.3 ? '#F59E0B' : '#FFFBEB'}
          transparent
          opacity={0.18 + sunsetT * 0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Twinkling stars in Scene 6 & 7 twilight */}
      {sunsetT > 0.25 &&
        stars.map((s, idx) => {
          const op = (sunsetT - 0.25) * 1.3 * (0.45 + 0.55 * Math.sin(frame * 0.08 + s.phase));
          return (
            <mesh key={idx} position={s.pos}>
              <sphereGeometry args={[s.size, 6, 6]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={Math.min(1, op)} toneMapped={false} />
            </mesh>
          );
        })}
    </group>
  );
};
