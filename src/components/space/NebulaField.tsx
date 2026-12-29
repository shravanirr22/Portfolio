import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSoftGlowTexture } from './planetTextures';

interface DustVeilConfig {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  opacity: number;
  speed: number;
}

/** Restrained astronomical dust clouds — navy, slate-indigo, muted amber & distant rose dust */
const VEILS: DustVeilConfig[] = [
  { position: [-14, 5, -34], scale: [40, 26, 1], color: '#1b2848', opacity: 0.24, speed: 0.004 },
  { position: [14, -4, -38], scale: [38, 22, 1], color: '#2b2438', opacity: 0.2, speed: -0.003 },
  { position: [0, 6, -54], scale: [46, 24, 1], color: '#3b2d26', opacity: 0.14, speed: 0.002 },
  { position: [-12, -3, -64], scale: [44, 28, 1], color: '#162c3f', opacity: 0.2, speed: -0.003 },
  { position: [11, 4, -76], scale: [42, 26, 1], color: '#2e2236', opacity: 0.18, speed: 0.003 },
  { position: [-4, 2, -88], scale: [56, 30, 1], color: '#1d243b', opacity: 0.22, speed: -0.002 },
];

interface NebulaFieldProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export function NebulaField({ isMobile, reducedMotion }: NebulaFieldProps) {
  const glowTex = useMemo(() => createSoftGlowTexture(), []);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => () => glowTex.dispose(), [glowTex]);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const cfg = VEILS[idx];
      if (!cfg) return;
      child.rotation.z += delta * cfg.speed;
    });
  });

  const active = isMobile ? VEILS.filter((_, idx) => idx % 2 === 0) : VEILS;

  return (
    <group ref={groupRef}>
      {active.map((cloud, idx) => (
        <mesh key={idx} position={cloud.position} scale={cloud.scale}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={glowTex}
            color={cloud.color}
            transparent
            opacity={cloud.opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}
