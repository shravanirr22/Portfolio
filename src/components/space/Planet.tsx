import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectItem } from '../../data/portfolio';
import { createMoonTexture, createPlanetTextures } from './planetTextures';

interface PlanetProps {
  project: ProjectItem;
  isSelected: boolean;
  onSelect: (project: ProjectItem) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}

/** Physically inspired Rayleigh-scattering crescent atmosphere shader */
const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDir;
  uniform float uIntensity;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = 1.0 - max(dot(vWorldNormal, vViewDir), 0.0);
    float fresnel = pow(rim, 4.0);
    float sunWrap = smoothstep(-0.32, 0.85, dot(vWorldNormal, normalize(uSunDir)));
    float glow = fresnel * (0.14 + 0.96 * sunWrap) * uIntensity;
    gl_FragColor = vec4(uColor, glow);
  }
`;

const SUN_DIRECTION = new THREE.Vector3(0.85, 0.42, 0.32).normalize();

export function Planet({
  project,
  isSelected,
  onSelect,
  isMobile,
  reducedMotion,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const { planet } = project;
  const texSize = isMobile ? 512 : 1024;
  const segments = isMobile ? 48 : 80;
  const oblateY = planet.oblateness ?? 1;

  const textures = useMemo(
    () => createPlanetTextures(planet.textureSeed, texSize),
    [planet.textureSeed, texSize]
  );

  useEffect(() => () => textures.dispose(), [textures]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const outerAtmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(planet.atmosphereColor) },
      uSunDir: { value: SUN_DIRECTION },
      uIntensity: { value: planet.textureSeed === 'earth' ? 1.18 : planet.textureSeed === 'mars' ? 0.92 : 0.72 },
    }),
    [planet.atmosphereColor, planet.textureSeed]
  );

  const innerHazeUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(planet.atmosphereColor) },
      uSunDir: { value: SUN_DIRECTION },
      uIntensity: { value: planet.textureSeed === 'earth' ? 0.46 : 0.25 },
    }),
    [planet.atmosphereColor, planet.textureSeed]
  );

  // Authentic wide ring geometry ONLY for Saturn
  const ringGeometry = useMemo(() => {
    if (!planet.hasRings) return null;
    const inner = planet.radius * 1.28;
    const outer = planet.radius * 2.42;
    const geo = new THREE.RingGeometry(inner, outer, isMobile ? 80 : 128);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    geo.computeVertexNormals();
    return geo;
  }, [planet.hasRings, planet.radius, isMobile]);

  useEffect(() => () => ringGeometry?.dispose(), [ringGeometry]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      const targetScale = isSelected ? 1.07 : hovered ? 1.025 : 1.0;
      const cur = groupRef.current.scale.x;
      groupRef.current.scale.setScalar(cur + (targetScale - cur) * 0.06);

      if (!reducedMotion) {
        groupRef.current.position.y =
          planet.position[1] + Math.sin(t * 0.26 + planet.position[2] * 0.2) * 0.06;
      }
    }

    if (!reducedMotion) {
      if (surfaceRef.current) surfaceRef.current.rotation.y += delta * 0.045;
      if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.06;
      if (ringRef.current) ringRef.current.rotation.z += delta * 0.004;
    }

    const baseGlow =
      planet.textureSeed === 'earth' ? 1.18 : planet.textureSeed === 'mars' ? 0.92 : 0.72;
    outerAtmoUniforms.uIntensity.value = THREE.MathUtils.lerp(
      outerAtmoUniforms.uIntensity.value,
      isSelected ? baseGlow + 0.28 : hovered ? baseGlow + 0.14 : baseGlow,
      0.06
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(project);
  };

  // Show clouds only for Earth (and whisper-faint haze for Saturn)
  const hasVisibleClouds = planet.textureSeed === 'earth';

  return (
    <group
      ref={groupRef}
      position={planet.position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Authentic planetary surface sphere (with Saturn's subtle real oblateness!) */}
      <mesh
        ref={surfaceRef}
        scale={[1, oblateY, 1]}
        rotation={planet.textureSeed === 'earth' ? [0.1, 0, -0.41] : [0, 0, 0]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[planet.radius, segments, segments]} />
        <meshStandardMaterial
          map={textures.colorMap}
          bumpMap={textures.bumpMap}
          bumpScale={planet.textureSeed === 'mars' ? 0.06 : 0.035}
          roughnessMap={textures.roughnessMap}
          roughness={1}
          metalness={0.04}
        />
      </mesh>

      {/* Swirling atmospheric clouds (Earth) */}
      {hasVisibleClouds && (
        <mesh ref={cloudsRef} rotation={[0.1, 0, -0.41]}>
          <sphereGeometry args={[planet.radius * 1.012, segments, segments]} />
          <meshStandardMaterial
            map={textures.cloudMap}
            transparent
            opacity={0.85}
            depthWrite={false}
            roughness={0.96}
          />
        </mesh>
      )}

      {/* Sunlit Rayleigh scattering outer atmospheric limb */}
      <mesh scale={[1, oblateY, 1]}>
        <sphereGeometry args={[planet.radius * 1.085, segments, segments]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          uniforms={outerAtmoUniforms}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle inner aerial perspective veil */}
      <mesh scale={[1, oblateY, 1]}>
        <sphereGeometry args={[planet.radius * 1.018, 48, 48]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          uniforms={innerHazeUniforms}
          transparent
          side={THREE.FrontSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Iconic multi-band Cassini rings — ONLY on Saturn */}
      {planet.hasRings && ringGeometry && textures.ringMap && (
        <mesh ref={ringRef} rotation={planet.ringTilt} geometry={ringGeometry}>
          <meshStandardMaterial
            map={textures.ringMap}
            transparent
            opacity={0.92}
            roughness={0.86}
            metalness={0.04}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Authentic cratered Moon — ONLY orbiting Earth */}
      {planet.hasMoon && (
        <EarthMoon
          orbitRadius={planet.radius * 1.72}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}

function EarthMoon({
  orbitRadius,
  reducedMotion,
}: {
  orbitRadius: number;
  reducedMotion: boolean;
}) {
  const moonRef = useRef<THREE.Mesh>(null);
  const moonTex = useMemo(() => createMoonTexture(256), []);
  useEffect(() => () => moonTex.dispose(), [moonTex]);

  useFrame(({ clock }) => {
    if (!moonRef.current) return;
    const angle = reducedMotion ? 0.95 : clock.getElapsedTime() * 0.14 + 0.95;
    moonRef.current.position.set(
      Math.cos(angle) * orbitRadius,
      Math.sin(angle * 0.85) * 0.52 + 0.45,
      Math.sin(angle) * orbitRadius * 0.72
    );
    if (!reducedMotion) {
      moonRef.current.rotation.y += 0.002;
    }
  });

  return (
    <mesh ref={moonRef}>
      <sphereGeometry args={[0.38, 32, 32]} />
      <meshStandardMaterial
        map={moonTex.colorMap}
        bumpMap={moonTex.bumpMap}
        bumpScale={0.03}
        roughness={0.96}
        metalness={0.0}
      />
    </mesh>
  );
}
