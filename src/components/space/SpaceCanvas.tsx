import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectItem } from '../../data/portfolio';
import { Starfield } from './Starfield';
import { NebulaField } from './NebulaField';
import { Planet } from './Planet';

export interface ScrollState {
  progress: number;
}

interface CameraRigProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  selectedProject: ProjectItem | null;
  reducedMotion: boolean;
  isTouch: boolean;
}

function CameraRig({
  scrollStateRef,
  selectedProject,
  reducedMotion,
  isTouch,
}: CameraRigProps) {
  const { camera } = useThree();
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetPos = useRef(new THREE.Vector3(0, 0.25, 6.2));
  const lookAtVec = useRef(new THREE.Vector3(1.2, -0.1, -14));
  const currentLookAt = useRef(new THREE.Vector3(1.2, -0.1, -14));

  // Sweeping cinema camera spline across Earth -> Saturn -> Mars
  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-0.35, 0.3, 6.2), // 0.00 Hero: distant eclipsed Earth + Moon
          new THREE.Vector3(0.45, -0.02, -5.8), // 0.25 Earth (KrishiSanjivani)
          new THREE.Vector3(-0.15, 0.52, -18.3), // 0.50 Saturn (PhishGuard — pulled back for sweeping rings)
          new THREE.Vector3(0.35, 0.16, -34.2), // 0.75 Mars (FarmRent)
          new THREE.Vector3(0.0, 1.35, -56.0), // 1.00 Deep Space Horizon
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
          new THREE.Vector3(-2.35, 0.28, -28.0),
          new THREE.Vector3(2.0, 0.12, -42.0),
          new THREE.Vector3(0.0, 0.45, -80.0),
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
        ? selectedProject.planet.radius * 3.15
        : selectedProject.planet.radius * 2.45;
      targetPos.current.set(px + sideOffset, py + 0.14, pz + zoomDist);
      lookAtVec.current.set(px, py, pz);
    } else {
      cameraCurve.getPoint(p, targetPos.current);
      lookCurve.getPoint(p, lookAtVec.current);

      targetPos.current.x += mx * 0.34;
      targetPos.current.y -= my * 0.2;
      lookAtVec.current.x += mx * 0.18;
      lookAtVec.current.y -= my * 0.1;
    }

    const damping = reducedMotion ? 1 : 0.058;
    camera.position.lerp(targetPos.current, damping);
    currentLookAt.current.lerp(lookAtVec.current, damping);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}

interface SpaceCanvasProps {
  scrollStateRef: React.MutableRefObject<ScrollState>;
  projects: ProjectItem[];
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem) => void;
  isMobile: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
}

export default function SpaceCanvas({
  scrollStateRef,
  projects,
  selectedProject,
  onSelectProject,
  isMobile,
  isTouch,
  reducedMotion,
}: SpaceCanvasProps) {
  return (
    <div
      className="fixed inset-0 z-0"
      aria-label="Interactive deep-space 3D scene"
    >
      <Canvas
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        camera={{
          position: [-0.35, 0.3, 6.2],
          fov: isMobile ? 52 : 42,
          near: 0.1,
          far: 210,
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
        <fog attach="fog" args={['#020308', 32, 118]} />

        {/* Subtle distant solar corona glare in the direction of the key sunlight */}
        <mesh position={[44, 24, -18]}>
          <sphereGeometry args={[1.6, 24, 24]} />
          <meshBasicMaterial color="#fff8e8" transparent opacity={0.9} fog={false} />
        </mesh>

        {/* Real astronomical chiaroscuro lighting: one intense distant sun, deep shadows */}
        <ambientLight intensity={0.09} color="#7c93b5" />
        <directionalLight position={[18, 9, 6.5]} intensity={3.3} color="#fff3e0" />
        {/* Faint cool back-rim separating silhouettes from black void */}
        <directionalLight position={[-14, -4, -18]} intensity={0.28} color="#8cd3f5" />

        <Starfield isMobile={isMobile} reducedMotion={reducedMotion} />
        <NebulaField isMobile={isMobile} reducedMotion={reducedMotion} />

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

        <CameraRig
          scrollStateRef={scrollStateRef}
          selectedProject={selectedProject}
          reducedMotion={reducedMotion}
          isTouch={isTouch}
        />
      </Canvas>
    </div>
  );
}
