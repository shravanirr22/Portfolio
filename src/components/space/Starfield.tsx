import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPinpointStarTexture } from './planetTextures';

interface StarLayerProps {
  count: number;
  spread: number;
  depth: number;
  size: number;
  speed: number;
  opacity: number;
  reducedMotion: boolean;
  sprite: THREE.CanvasTexture;
}

/** Real blackbody star color temperatures (O/B/A/F/G/K stars) */
const BLACKBODY_COLORS = [
  '#ffffff', // pure white A
  '#f8f5ef', // warm white F
  '#dcebff', // crisp blue-white B
  '#ffe5c4', // soft amber G/K
  '#c4d9f5', // pale celestial blue
];

function StarLayer({
  count,
  spread,
  depth,
  size,
  speed,
  opacity,
  reducedMotion,
  sprite,
}: StarLayerProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * spread;
      positions[i3 + 1] = (Math.random() - 0.5) * spread * 0.65;
      positions[i3 + 2] = 10 - Math.random() * depth;

      const c = new THREE.Color(
        BLACKBODY_COLORS[Math.floor(Math.random() * BLACKBODY_COLORS.length)]
      );
      const brightness = 0.45 + Math.pow(Math.random(), 2.2) * 0.55;
      colors[i3] = c.r * brightness;
      colors[i3 + 1] = c.g * brightness;
      colors[i3 + 2] = c.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count, spread, depth]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.z += delta * speed;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={size}
        map={sprite}
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** Faint diagonal Milky Way star dust band */
function GalacticBand({ count, sprite }: { count: number; sprite: THREE.CanvasTexture }) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const t = (Math.random() - 0.5) * 86;
      const bandWidth = (Math.random() - 0.5 + Math.random() - 0.5) * 6.8;
      positions[i3] = t;
      positions[i3 + 1] = t * 0.34 + bandWidth;
      positions[i3 + 2] = -36 - Math.random() * 68;

      const c = new THREE.Color(Math.random() > 0.45 ? '#dbe4f0' : '#f0dcc2');
      const b = 0.16 + Math.random() * 0.4;
      colors[i3] = c.r * b;
      colors[i3 + 1] = c.g * b;
      colors[i3 + 2] = c.b * b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        size={0.14}
        map={sprite}
        vertexColors
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

interface MeteorProps {
  startPos: [number, number, number];
  velocity: [number, number, number];
  interval: number;
  offset: number;
  reducedMotion: boolean;
}

/** Razor-thin realistic silver-ice meteor streak */
function MeteorStreak({
  startPos,
  velocity,
  interval,
  offset,
  reducedMotion,
}: MeteorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lineMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const dir = useMemo(
    () => new THREE.Vector3(...velocity).normalize(),
    [velocity]
  );

  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
    return q;
  }, [dir]);

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current || !lineMatRef.current) return;
    const t = (clock.getElapsedTime() + offset) % interval;
    const active = t < 1.35;
    groupRef.current.visible = active;
    if (!active) return;

    const p = t / 1.35;
    groupRef.current.position.set(
      startPos[0] + velocity[0] * t,
      startPos[1] + velocity[1] * t,
      startPos[2] + velocity[2] * t
    );

    lineMatRef.current.opacity = Math.sin(p * Math.PI) * 0.72;
  });

  if (reducedMotion) return null;

  return (
    <group ref={groupRef} quaternion={quat} visible={false}>
      <mesh position={[0, 2.8, 0]}>
        <planeGeometry args={[0.022, 5.6]} />
        <meshBasicMaterial
          ref={lineMatRef}
          color="#f8f5ef"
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

interface StarfieldProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export function Starfield({ isMobile, reducedMotion }: StarfieldProps) {
  const sprite = useMemo(() => createPinpointStarTexture(), []);
  useEffect(() => () => sprite.dispose(), [sprite]);

  const multiplier = isMobile ? 0.55 : 1;

  return (
    <group>
      {/* Distant dense micro-stars */}
      <StarLayer
        count={Math.round(3200 * multiplier)}
        spread={86}
        depth={130}
        size={0.11}
        speed={0.0008}
        opacity={0.92}
        reducedMotion={reducedMotion}
        sprite={sprite}
      />
      {/* Mid crisp stars */}
      <StarLayer
        count={Math.round(920 * multiplier)}
        spread={58}
        depth={110}
        size={0.19}
        speed={0.0016}
        opacity={0.88}
        reducedMotion={reducedMotion}
        sprite={sprite}
      />
      {/* Sparse prominent stars */}
      <StarLayer
        count={Math.round(140 * multiplier)}
        spread={44}
        depth={95}
        size={0.3}
        speed={0.0022}
        opacity={0.95}
        reducedMotion={reducedMotion}
        sprite={sprite}
      />

      {/* Galactic dust plane */}
      <GalacticBand count={Math.round(1400 * multiplier)} sprite={sprite} />

      {/* Rare razor-sharp meteors */}
      <MeteorStreak
        startPos={[22, 11, -30]}
        velocity={[-28, -9.5, 4]}
        interval={12}
        offset={2.1}
        reducedMotion={reducedMotion}
      />
      <MeteorStreak
        startPos={[-20, 12, -48]}
        velocity={[24, -8.2, 3]}
        interval={16}
        offset={8.4}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
