import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useLoader, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectItem } from '../../data/portfolio';

interface PlanetProps {
  project: ProjectItem;
  isSelected: boolean;
  onSelect: (project: ProjectItem) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}

/** Sun world position matching SolarSystemBackdrop's SunCorona & directional key light */
export const SUN_WORLD_POS = new THREE.Vector3(54, 24, -14);

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunPos;
  uniform float uIntensity;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunPos - vWorldPos);
    float rim = 1.0 - max(dot(vWorldNormal, viewDir), 0.0);
    float fresnel = pow(rim, 3.8);
    float sunWrap = smoothstep(-0.28, 0.85, dot(vWorldNormal, sunDir));
    float glow = fresnel * (0.12 + 0.98 * sunWrap) * uIntensity;
    gl_FragColor = vec4(uColor, glow);
  }
`;

/** Earth shader blending real satellite day map + ocean specular + night-side golden city lights */
const EARTH_DAY_NIGHT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const EARTH_DAY_NIGHT_FRAGMENT = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecMap;
  uniform vec3 uSunPos;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 H = normalize(L + V);

    float ndl = dot(N, L);
    float dayMix = smoothstep(-0.18, 0.28, ndl);
    float lit = max(ndl, 0.0);

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    float specMask = texture2D(uSpecMap, vUv).r;

    // Warm sunlit diffuse + realistic ocean sun glint
    float spec = pow(max(dot(N, H), 0.0), 42.0) * specMask * lit * 0.65;
    vec3 litDay = dayColor * (0.04 + 1.18 * lit) + vec3(1.0, 0.94, 0.84) * spec;

    // Subtle twilight blue atmospheric scatter right along the terminator
    float twilight = exp(-pow(ndl * 4.5, 2.0)) * 0.16;
    vec3 twilightTint = vec3(0.32, 0.56, 0.95) * twilight;

    // Real golden city lights glowing smoothly across the dark hemisphere
    vec3 cityGlow = nightColor * vec3(1.25, 0.95, 0.68) * (1.0 - dayMix) * 1.15;

    vec3 color = mix(cityGlow + dayColor * 0.015, litDay, dayMix) + twilightTint;
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Saturn ring shader with real planet shadow cast cleanly across the back of its rings */
const RING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const RING_FRAGMENT = /* glsl */ `
  uniform sampler2D uRingMap;
  uniform vec3 uPlanetCenter;
  uniform float uPlanetRadius;
  uniform vec3 uSunPos;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vec4 tex = texture2D(uRingMap, vUv);
    if (tex.a < 0.02) discard;

    // Ray-sphere shadow test: is the sun occluded by Saturn from this ring point?
    vec3 toSun = normalize(uSunPos - vWorldPos);
    vec3 oc = vWorldPos - uPlanetCenter;
    float proj = dot(oc, toSun);
    float shadow = 1.0;
    if (proj < 0.0) {
      vec3 closest = oc - toSun * proj;
      float dist = length(closest);
      shadow = smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.06, dist);
      shadow = mix(0.08, 1.0, shadow);
    }

    gl_FragColor = vec4(tex.rgb * shadow * 1.05, tex.a * 0.94);
  }
`;

function EarthWorld({
  project,
  isSelected,
  onSelect,
  isMobile,
  reducedMotion,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const [dayMap, nightMap, cloudMap, specMap, moonMap] = useLoader(
    THREE.TextureLoader,
    [
      '/textures/earth_day.jpg',
      '/textures/earth_night.jpg',
      '/textures/earth_clouds.jpg',
      '/textures/earth_specular.jpg',
      '/textures/moon.jpg',
    ]
  );

  useMemo(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace;
    nightMap.colorSpace = THREE.SRGBColorSpace;
    moonMap.colorSpace = THREE.SRGBColorSpace;
  }, [dayMap, nightMap, moonMap]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const earthUniforms = useMemo(
    () => ({
      uDayMap: { value: dayMap },
      uNightMap: { value: nightMap },
      uSpecMap: { value: specMap },
      uSunPos: { value: SUN_WORLD_POS },
    }),
    [dayMap, nightMap, specMap]
  );

  const atmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#6bb6ff') },
      uSunPos: { value: SUN_WORLD_POS },
      uIntensity: { value: 1.15 },
    }),
    []
  );

  const { planet } = project;
  const segments = isMobile ? 48 : 80;

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const targetScale = isSelected ? 1.06 : hovered ? 1.025 : 1.0;
      const cur = groupRef.current.scale.x;
      groupRef.current.scale.setScalar(cur + (targetScale - cur) * 0.06);
      if (!reducedMotion) {
        groupRef.current.position.y = planet.position[1] + Math.sin(t * 0.25) * 0.06;
      }
    }
    if (!reducedMotion) {
      if (surfaceRef.current) surfaceRef.current.rotation.y += delta * 0.04;
      if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.056;
    }
    if (moonRef.current) {
      const angle = reducedMotion ? 0.85 : t * 0.14 + 0.85;
      const r = planet.radius * 1.72;
      moonRef.current.position.set(
        Math.cos(angle) * r,
        Math.sin(angle * 0.85) * 0.48 + 0.42,
        Math.sin(angle) * r * 0.72
      );
      if (!reducedMotion) moonRef.current.rotation.y += delta * 0.08;
    }
    atmoUniforms.uIntensity.value = THREE.MathUtils.lerp(
      atmoUniforms.uIntensity.value,
      isSelected ? 1.42 : hovered ? 1.28 : 1.12,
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
      {/* Real NASA satellite Earth with night-side golden city lights shader */}
      <mesh ref={surfaceRef} rotation={[0.1, 1.8, -0.41]}>
        <sphereGeometry args={[planet.radius, segments, segments]} />
        <shaderMaterial
          vertexShader={EARTH_DAY_NIGHT_VERTEX}
          fragmentShader={EARTH_DAY_NIGHT_FRAGMENT}
          uniforms={earthUniforms}
        />
      </mesh>

      {/* Real global cloud cover deck */}
      <mesh ref={cloudsRef} rotation={[0.1, 1.2, -0.41]}>
        <sphereGeometry args={[planet.radius * 1.012, segments, segments]} />
        <meshStandardMaterial
          map={cloudMap}
          alphaMap={cloudMap}
          transparent
          opacity={0.78}
          depthWrite={false}
          roughness={0.95}
        />
      </mesh>

      {/* Rayleigh atmospheric blue halo */}
      <mesh>
        <sphereGeometry args={[planet.radius * 1.085, segments, segments]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          uniforms={atmoUniforms}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Real cratered lunar Moon */}
      <mesh ref={moonRef}>
        <sphereGeometry args={[0.38, 36, 36]} />
        <meshStandardMaterial
          map={moonMap}
          bumpMap={moonMap}
          bumpScale={0.04}
          roughness={0.96}
          metalness={0}
        />
      </mesh>
    </group>
  );
}

function SaturnWorld({
  project,
  isSelected,
  onSelect,
  isMobile,
  reducedMotion,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const [saturnMap, ringMap] = useLoader(THREE.TextureLoader, [
    '/textures/saturn.jpg',
    '/textures/saturn_ring.png',
  ]);

  useMemo(() => {
    saturnMap.colorSpace = THREE.SRGBColorSpace;
    ringMap.colorSpace = THREE.SRGBColorSpace;
  }, [saturnMap, ringMap]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const { planet } = project;
  const segments = isMobile ? 48 : 80;
  const oblateY = planet.oblateness ?? 0.91;

  const ringGeometry = useMemo(() => {
    const inner = planet.radius * 1.24;
    const outer = planet.radius * 2.42;
    const geo = new THREE.RingGeometry(inner, outer, isMobile ? 88 : 144);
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

  const planetCenterVec = useMemo(
    () => new THREE.Vector3(...planet.position),
    [planet.position]
  );

  const ringUniforms = useMemo(
    () => ({
      uRingMap: { value: ringMap },
      uPlanetCenter: { value: planetCenterVec },
      uPlanetRadius: { value: planet.radius },
      uSunPos: { value: SUN_WORLD_POS },
    }),
    [ringMap, planetCenterVec, planet.radius]
  );

  const atmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#f0dfb8') },
      uSunPos: { value: SUN_WORLD_POS },
      uIntensity: { value: 0.72 },
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const targetScale = isSelected ? 1.06 : hovered ? 1.025 : 1.0;
      const cur = groupRef.current.scale.x;
      groupRef.current.scale.setScalar(cur + (targetScale - cur) * 0.06);
      if (!reducedMotion) {
        groupRef.current.position.y = planet.position[1] + Math.sin(t * 0.24 + 1.5) * 0.06;
      }
      ringUniforms.uPlanetCenter.value.copy(groupRef.current.position);
    }
    if (!reducedMotion && surfaceRef.current) {
      surfaceRef.current.rotation.y += delta * 0.055;
    }
    atmoUniforms.uIntensity.value = THREE.MathUtils.lerp(
      atmoUniforms.uIntensity.value,
      isSelected ? 0.96 : hovered ? 0.85 : 0.72,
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
      {/* Real NASA Cassini Saturn surface with authentic axial oblateness */}
      <mesh ref={surfaceRef} scale={[1, oblateY, 1]}>
        <sphereGeometry args={[planet.radius, segments, segments]} />
        <meshStandardMaterial map={saturnMap} roughness={0.86} metalness={0.02} />
      </mesh>

      {/* Soft gold-ivory atmospheric limb */}
      <mesh scale={[1, oblateY, 1]}>
        <sphereGeometry args={[planet.radius * 1.065, segments, segments]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          uniforms={atmoUniforms}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Real multi-band Cassini rings with live planetary shadow shader */}
      <mesh rotation={planet.ringTilt} geometry={ringGeometry}>
        <shaderMaterial
          vertexShader={RING_VERTEX}
          fragmentShader={RING_FRAGMENT}
          uniforms={ringUniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function MarsWorld({
  project,
  isSelected,
  onSelect,
  isMobile,
  reducedMotion,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const marsMap = useLoader(THREE.TextureLoader, '/textures/mars.jpg');
  useMemo(() => {
    marsMap.colorSpace = THREE.SRGBColorSpace;
  }, [marsMap]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const atmoUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#e28b63') },
      uSunPos: { value: SUN_WORLD_POS },
      uIntensity: { value: 0.85 },
    }),
    []
  );

  const { planet } = project;
  const segments = isMobile ? 48 : 80;

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const targetScale = isSelected ? 1.06 : hovered ? 1.025 : 1.0;
      const cur = groupRef.current.scale.x;
      groupRef.current.scale.setScalar(cur + (targetScale - cur) * 0.06);
      if (!reducedMotion) {
        groupRef.current.position.y = planet.position[1] + Math.sin(t * 0.27 + 3.1) * 0.06;
      }
    }
    if (!reducedMotion && surfaceRef.current) {
      surfaceRef.current.rotation.y += delta * 0.042;
    }
    atmoUniforms.uIntensity.value = THREE.MathUtils.lerp(
      atmoUniforms.uIntensity.value,
      isSelected ? 1.12 : hovered ? 0.98 : 0.85,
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
      {/* Real NASA Mars surface map with rugged crater relief */}
      <mesh ref={surfaceRef} rotation={[0.08, 0.4, -0.44]}>
        <sphereGeometry args={[planet.radius, segments, segments]} />
        <meshStandardMaterial
          map={marsMap}
          bumpMap={marsMap}
          bumpScale={0.075}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Thin dusty Martian peach-amber horizon glow */}
      <mesh>
        <sphereGeometry args={[planet.radius * 1.06, segments, segments]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          uniforms={atmoUniforms}
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function Planet(props: PlanetProps) {
  if (props.project.planet.textureSeed === 'earth') {
    return <EarthWorld {...props} />;
  }
  if (props.project.planet.textureSeed === 'saturn') {
    return <SaturnWorld {...props} />;
  }
  return <MarsWorld {...props} />;
}
