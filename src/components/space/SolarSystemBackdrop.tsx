import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { createPinpointStarTexture, createSoftGlowTexture } from './planetTextures';

/**
 * Full 360° volumetric deep-space environment:
 * - Real 2K Milky Way spherical sky dome (visible in every direction!)
 * - Spherical 3D star shells with realistic blackbody star temperatures
 * - Instanced 3D rocky asteroid belt drifting slowly in orbit
 * - Delicate Kepler orbital rings mapping the Solar System layout
 * - Distant sunlit corona anchored along the key sunlight vector
 */

const BLACKBODY_COLORS = [
  '#ffffff',
  '#f8f5ef',
  '#dcebff',
  '#ffe5c4',
  '#c4d9f5',
];

function MilkyWayDome({ reducedMotion }: { reducedMotion: boolean }) {
  const texture = useLoader(THREE.TextureLoader, '/textures/milky_way.jpg');
  const meshRef = useRef<THREE.Mesh>(null);

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  useFrame((_, delta) => {
    if (!reducedMotion && meshRef.current) {
      meshRef.current.rotation.y += delta * 0.0025;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[0.35, 0.8, 0.25]}>
      <sphereGeometry args={[175, 48, 32]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        color="#a9b5cc"
        depthWrite={false}
      />
    </mesh>
  );
}

function SphericalStars({
  count,
  minRadius,
  maxRadius,
  size,
  sprite,
  reducedMotion,
}: {
  count: number;
  minRadius: number;
  maxRadius: number;
  size: number;
  sprite: THREE.CanvasTexture;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      // Uniform distribution on spherical 3D shell
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = minRadius + Math.random() * (maxRadius - minRadius);

      const i3 = i * 3;
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.cos(phi);
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 24;

      const c = new THREE.Color(
        BLACKBODY_COLORS[Math.floor(Math.random() * BLACKBODY_COLORS.length)]
      );
      const lum = 0.42 + Math.pow(Math.random(), 2.1) * 0.58;
      colors[i3] = c.r * lum;
      colors[i3 + 1] = c.g * lum;
      colors[i3 + 2] = c.b * lum;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count, minRadius, maxRadius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) {
      ref.current.rotation.y += delta * 0.0018;
    }
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={size}
        map={sprite}
        vertexColors
        transparent
        opacity={0.92}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** Instanced 3D rocky asteroid belt gently orbiting between inner & outer planets */
function AsteroidBelt({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const rockData = useMemo(() => {
    return Array.from({ length: count }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const radius = 19 + Math.random() * 14;
      const y = (Math.random() - 0.5) * 3.4;
      const scale = 0.03 + Math.random() * 0.095;
      const rx = Math.random() * Math.PI;
      const ry = Math.random() * Math.PI;
      return { angle, radius, y, scale, rx, ry };
    });
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    rockData.forEach((d, idx) => {
      dummy.position.set(Math.cos(d.angle) * d.radius, d.y, Math.sin(d.angle) * d.radius);
      dummy.rotation.set(d.rx, d.ry, d.rx * 0.5);
      dummy.scale.set(d.scale * 1.25, d.scale * 0.85, d.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [rockData]);

  useFrame((_, delta) => {
    if (!reducedMotion && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.012;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, -24]} rotation={[0.08, 0, -0.06]}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#8c837a" roughness={0.94} metalness={0.08} />
      </instancedMesh>
    </group>
  );
}

/** Razor-thin Kepler orbital path lines mapping the systematic Solar System layout */
function OrbitalPaths() {
  const rings = useMemo(() => {
    const makeRing = (radius: number, tiltX: number, tiltZ: number, color: string, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      const segments = 128;
      for (let i = 0; i <= segments; i += 1) {
        const a = (i / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      return { geo, tiltX, tiltZ, color, opacity };
    };

    return [
      makeRing(10.8, 0.04, -0.02, '#6bb6ff', 0.16),
      makeRing(19.5, 0.07, 0.03, '#e8c499', 0.14),
      makeRing(29.2, -0.05, -0.03, '#d97c54', 0.14),
    ];
  }, []);

  useEffect(() => () => rings.forEach((r) => r.geo.dispose()), [rings]);

  return (
    <group position={[0, -0.1, -24]}>
      {rings.map((ring, idx) => (
        <lineLoop
          key={idx}
          geometry={ring.geo}
          rotation={[ring.tiltX, 0, ring.tiltZ]}
        >
          <lineBasicMaterial
            color={ring.color}
            transparent
            opacity={ring.opacity}
            depthWrite={false}
          />
        </lineLoop>
      ))}
    </group>
  );
}

/** Realistic distant Sun & atmospheric solar corona aligned with scene directionalLight */
export function SunCorona({ position }: { position: [number, number, number] }) {
  const glowTex = useMemo(() => createSoftGlowTexture(), []);
  useEffect(() => () => glowTex.dispose(), [glowTex]);

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[2.1, 32, 32]} />
        <meshBasicMaterial color="#fff8e8" fog={false} />
      </mesh>
      <sprite scale={[24, 24, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#ffdcb0"
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </sprite>
      <sprite scale={[52, 52, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#7eb8f0"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fog={false}
        />
      </sprite>
    </group>
  );
}

/** Rare ultra-thin meteor streak flying through 3D space */
function MeteorStreak({
  startPos,
  velocity,
  interval,
  offset,
  reducedMotion,
}: {
  startPos: [number, number, number];
  velocity: [number, number, number];
  interval: number;
  offset: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const quat = useMemo(() => {
    const dir = new THREE.Vector3(...velocity).normalize();
    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.negate()
    );
  }, [velocity]);

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current || !matRef.current) return;
    const t = (clock.getElapsedTime() + offset) % interval;
    const active = t < 1.3;
    groupRef.current.visible = active;
    if (!active) return;

    const p = t / 1.3;
    groupRef.current.position.set(
      startPos[0] + velocity[0] * t,
      startPos[1] + velocity[1] * t,
      startPos[2] + velocity[2] * t
    );
    matRef.current.opacity = Math.sin(p * Math.PI) * 0.72;
  });

  if (reducedMotion) return null;

  return (
    <group ref={groupRef} quaternion={quat} visible={false}>
      <mesh position={[0, 3.0, 0]}>
        <planeGeometry args={[0.025, 6.0]} />
        <meshBasicMaterial
          ref={matRef}
          color="#fff8ec"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function SolarSystemBackdrop({
  isMobile,
  reducedMotion,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const sprite = useMemo(() => createPinpointStarTexture(), []);
  useEffect(() => () => sprite.dispose(), [sprite]);

  const scale = isMobile ? 0.55 : 1;

  return (
    <group>
      <MilkyWayDome reducedMotion={reducedMotion} />

      <SphericalStars
        count={Math.round(2800 * scale)}
        minRadius={52}
        maxRadius={160}
        size={0.28}
        sprite={sprite}
        reducedMotion={reducedMotion}
      />
      <SphericalStars
        count={Math.round(620 * scale)}
        minRadius={36}
        maxRadius={96}
        size={0.44}
        sprite={sprite}
        reducedMotion={reducedMotion}
      />

      <AsteroidBelt count={Math.round(260 * scale)} reducedMotion={reducedMotion} />
      <OrbitalPaths />

      <SunCorona position={[54, 24, -14]} />

      <MeteorStreak
        startPos={[28, 12, -32]}
        velocity={[-32, -10, 6]}
        interval={12}
        offset={2.5}
        reducedMotion={reducedMotion}
      />
      <MeteorStreak
        startPos={[-24, 14, -44]}
        velocity={[28, -9, 5]}
        interval={16}
        offset={8.2}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
