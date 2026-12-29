import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectItem } from '../../data/portfolio';
import { createPlanetTextures } from './planetTextures';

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
    float fresnel = pow(rim, 4.2);
    // Brighten sunlit atmospheric limb, fade gently into shadow on the night side
    float sunWrap = smoothstep(-0.35, 0.85, dot(vWorldNormal, normalize(uSunDir)));
    float glow = fresnel * (0.14 + 0.95 * sunWrap) * uIntensity;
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
      uIntensity: { value: 1.05 },
    }),
    [planet.atmosphereColor]
  );

  const innerHazeUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(planet.atmosphereColor) },
      uSunDir: { value: SUN_DIRECTION },
      uIntensity: { value: 0.42 },
    }),
    [planet.atmosphereColor]
  );

  const ringGeometry = useMemo(() => {
    const inner = planet.radius * 1.4;
    const outer = planet.radius * 2.38;
    const geo = new THREE.RingGeometry(inner, outer, isMobile ? 72 : 128);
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
  }, [planet.radius, isMobile]);

  useEffect(() => () => ringGeometry.dispose(), [ringGeometry]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      const targetScale = isSelected ? 1.08 : hovered ? 1.03 : 1.0;
      const cur = groupRef.current.scale.x;
      groupRef.current.scale.setScalar(cur + (targetScale - cur) * 0.06);

      if (!reducedMotion) {
        groupRef.current.position.y =
          planet.position[1] + Math.sin(t * 0.28 + planet.position[2] * 0.2) * 0.07;
      }
    }

    if (!reducedMotion) {
      if (surfaceRef.current) surfaceRef.current.rotation.y += delta * 0.045;
      if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.062;
      if (ringRef.current) ringRef.current.rotation.z += delta * 0.008;
    }

    outerAtmoUniforms.uIntensity.value = THREE.MathUtils.lerp(
      outerAtmoUniforms.uIntensity.value,
      isSelected ? 1.32 : hovered ? 1.2 : 1.05,
      0.06
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(project);
  };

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
      {/* Realistic planetary surface with bump + specular ocean roughness */}
      <mesh ref={surfaceRef} castShadow receiveShadow>
        <sphereGeometry args={[planet.radius, segments, segments]} />
        <meshStandardMaterial
          map={textures.colorMap}
          bumpMap={textures.bumpMap}
          bumpScale={0.04}
          roughnessMap={textures.roughnessMap}
          roughness={1}
          metalness={0.06}
        />
      </mesh>

      {/* Thin atmospheric cloud layer */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[planet.radius * 1.012, segments, segments]} />
        <meshStandardMaterial
          map={textures.cloudMap}
          transparent
          opacity={0.78}
          depthWrite={false}
          roughness={0.95}
        />
      </mesh>

      {/* Sunlit Rayleigh outer atmosphere limb */}
      <mesh>
        <sphereGeometry args={[planet.radius * 1.095, segments, segments]} />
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
      <mesh>
        <sphereGeometry args={[planet.radius * 1.02, 48, 48]} />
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

      {/* Fine dusty Cassini-style ring system */}
      <mesh ref={ringRef} rotation={planet.ringTilt} geometry={ringGeometry}>
        <meshStandardMaterial
          map={textures.ringMap}
          transparent
          opacity={0.86}
          roughness={0.9}
          metalness={0.02}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
