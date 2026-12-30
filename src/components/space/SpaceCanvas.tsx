import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ProjectItem } from '../../data/portfolio';
import { SolarSystemBackdrop } from './SolarSystemBackdrop';
import { Planet, SUN_WORLD_POS } from './Planet';

export interface ScrollState {
  progress: number;
}

export interface CameraTargetOverride {
  position: [number, number, number];
  lookAt: [number, number, number];
}

interface CameraRigProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  selectedProject: ProjectItem | null;
  exploreMode: boolean;
  cameraOverride: CameraTargetOverride | null;
  reducedMotion: boolean;
  isTouch: boolean;
}

function GuidedCameraRig({
  scrollStateRef,
  selectedProject,
  cameraOverride,
  reducedMotion,
  isTouch,
}: Omit<CameraRigProps, 'exploreMode'>) {
  const { camera } = useThree();
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetPos = useRef(new THREE.Vector3(-0.35, 0.3, 6.2));
  const lookAtVec = useRef(new THREE.Vector3(1.15, -0.05, -13.6));
  const currentLookAt = useRef(new THREE.Vector3(1.15, -0.05, -13.6));

  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-0.35, 0.3, 6.2), // 0.00 Hero: distant eclipsed Earth + Moon
          new THREE.Vector3(0.45, -0.02, -5.8), // 0.25 Earth (KrishiSanjivani)
          new THREE.Vector3(-0.15, 0.56, -18.1), // 0.50 Saturn (PhishGuard)
          new THREE.Vector3(0.35, 0.16, -34.0), // 0.75 Mars (FarmRent)
          new THREE.Vector3(0.0, 2.2, -58.0), // 1.00 Outer Observatory Horizon
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(1.15, -0.05, -13.6),
          new THREE.Vector3(2.2, -0.1, -13.6),
          new THREE.Vector3(-2.35, 0.24, -28.0),
          new THREE.Vector3(2.0, 0.12, -42.0),
          new THREE.Vector3(0.0, 0.4, -82.0),
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  useEffect(() => {
    if (isTouch || reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isTouch, reducedMotion]);

  useFrame(() => {
    const p = Math.min(1, Math.max(0, scrollStateRef.current.progress));
    const mx = isTouch || reducedMotion ? 0 : mouseRef.current.x;
    const my = isTouch || reducedMotion ? 0 : mouseRef.current.y;

    if (selectedProject) {
      const [px, py, pz] = selectedProject.planet.position;
      const sideOffset = px >= 0 ? -0.95 : 0.95;
      const zoomDist = selectedProject.planet.hasRings
        ? selectedProject.planet.radius * 3.35
        : selectedProject.planet.radius * 2.55;
      targetPos.current.set(px + sideOffset, py + 0.18, pz + zoomDist);
      lookAtVec.current.set(px, py, pz);
    } else if (cameraOverride) {
      targetPos.current.set(...cameraOverride.position);
      lookAtVec.current.set(...cameraOverride.lookAt);
    } else {
      cameraCurve.getPoint(p, targetPos.current);
      lookCurve.getPoint(p, lookAtVec.current);
      targetPos.current.x += mx * 0.42;
      targetPos.current.y -= my * 0.24;
      lookAtVec.current.x += mx * 0.22;
      lookAtVec.current.y -= my * 0.14;
    }

    const damping = reducedMotion ? 1 : 0.06;
    camera.position.lerp(targetPos.current, damping);
    currentLookAt.current.lerp(lookAtVec.current, damping);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}

/** Interactive 360° Free-Orbit controls allowing travel in ANY direction systematically */
function FreeOrbitRig({
  cameraOverride,
}: {
  cameraOverride: CameraTargetOverride | null;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (!cameraOverride) return;
    desiredPos.current = new THREE.Vector3(...cameraOverride.position);
    desiredTarget.current = new THREE.Vector3(...cameraOverride.lookAt);
  }, [cameraOverride]);

  useFrame(() => {
    if (!desiredPos.current || !desiredTarget.current || !controlsRef.current) return;
    camera.position.lerp(desiredPos.current, 0.06);
    controlsRef.current.target.lerp(desiredTarget.current, 0.06);
    controlsRef.current.update();

    if (camera.position.distanceTo(desiredPos.current) < 0.25) {
      desiredPos.current = null;
      desiredTarget.current = null;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      enablePan
      enableZoom
      minDistance={3.2}
      maxDistance={85}
      onStart={() => {
        // User grabbed mouse/touch -> yield immediately to free movement
        desiredPos.current = null;
        desiredTarget.current = null;
      }}
    />
  );
}

interface SpaceCanvasProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  projects: ProjectItem[];
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem) => void;
  exploreMode: boolean;
  cameraOverride: CameraTargetOverride | null;
  isMobile: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
}

export default function SpaceCanvas({
  scrollStateRef,
  projects,
  selectedProject,
  onSelectProject,
  exploreMode,
  cameraOverride,
  isMobile,
  isTouch,
  reducedMotion,
}: SpaceCanvasProps) {
  return (
    <div
      className={`fixed inset-0 ${exploreMode ? 'z-20 cursor-grab active:cursor-grabbing' : 'z-0'}`}
      aria-label="Interactive 3D Solar System scene"
    >
      <Canvas
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        camera={{
          position: [-0.35, 0.3, 6.2],
          fov: isMobile ? 54 : 44,
          near: 0.1,
          far: 320,
        }}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          alpha: true,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#020308', 1);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <color attach="background" args={['#020308']} />

        {/* Real directional sunlight positioned directly at the distant SunCorona */}
        <ambientLight intensity={0.08} color="#8ba3c4" />
        <directionalLight
          position={[SUN_WORLD_POS.x, SUN_WORLD_POS.y, SUN_WORLD_POS.z]}
          intensity={3.2}
          color="#fff4e0"
        />
        <directionalLight position={[-18, -6, -24]} intensity={0.22} color="#7aa7d6" />

        <Suspense fallback={null}>
          <SolarSystemBackdrop isMobile={isMobile} reducedMotion={reducedMotion} />

          {projects.map((project) => (
            <Planet
              key={project.id}
              project={project}
              isSelected={selectedProject?.id === project.id}
              onSelect={onSelectProject}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          ))}
        </Suspense>

        {exploreMode ? (
          <FreeOrbitRig cameraOverride={cameraOverride} />
        ) : (
          <GuidedCameraRig
            scrollStateRef={scrollStateRef}
            selectedProject={selectedProject}
            cameraOverride={cameraOverride}
            reducedMotion={reducedMotion}
            isTouch={isTouch}
          />
        )}
      </Canvas>
    </div>
  );
}
