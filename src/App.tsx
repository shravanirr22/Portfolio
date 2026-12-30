import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, ProjectItem } from './data/portfolio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useDeviceTier } from './hooks/useDeviceTier';
import { useLenisGsap } from './hooks/useLenisGsap';
import { RocketIntro } from './components/intro/RocketIntro';
import { Navbar } from './components/ui/Navbar';
import { ChapterRail } from './components/ui/ChapterRail';
import { SpatialMapHUD, SpatialSector } from './components/ui/SpatialMapHUD';
import { AmbientAudio } from './components/ui/AmbientAudio';
import { CursorGlow } from './components/ui/CursorGlow';
import { SpaceFallback } from './components/space/SpaceFallback';
import { HeroSection } from './sections/HeroSection';
import { ProjectPlanetSection } from './sections/ProjectPlanetSection';
import { AboutSection } from './sections/AboutSection';
import { SkillsConstellation } from './sections/SkillsConstellation';
import { MissionLogSection } from './sections/MissionLogSection';
import { TrainingSection } from './sections/TrainingSection';
import { ContactSection } from './sections/ContactSection';
import { ProjectCardModal } from './components/projects/ProjectCardModal';
import type { CameraTargetOverride, ScrollState } from './components/space/SpaceCanvas';

gsap.registerPlugin(ScrollTrigger);

// Lazy-load the WebGL / React Three Fiber bundle so first paint stays instant
const SpaceCanvas = lazy(() => import('./components/space/SpaceCanvas'));

const PLANET_SECTION_IDS: Record<ProjectItem['id'], string> = {
  krishisanjivani: 'projects',
  phishguard: 'project-phishguard',
  farmrent: 'project-farmrent',
};

const CAMERA_ANCHORS: Array<{ id: string; progress: number }> = [
  { id: 'hero', progress: 0.0 },
  { id: 'projects', progress: 0.25 },
  { id: 'project-phishguard', progress: 0.5 },
  { id: 'project-farmrent', progress: 0.75 },
  { id: 'about', progress: 1.0 },
];

export default function App() {
  const reducedMotion = useReducedMotion();
  const { isMobile, isTouch, webglSupported } = useDeviceTier();

  const [showIntro, setShowIntro] = useState<boolean>(() => !reducedMotion);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [exploreMode, setExploreMode] = useState<boolean>(false);
  const [cameraOverride, setCameraOverride] = useState<CameraTargetOverride | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  // Mutable ref updated directly by GSAP ScrollTrigger for zero-rerender 60fps camera flight
  const scrollStateRef = useRef<ScrollState>({ progress: 0 });
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { scrollToId } = useLenisGsap({
    enabled: !reducedMotion,
    locked: showIntro || Boolean(selectedProject) || exploreMode,
  });

  useEffect(() => {
    if (reducedMotion) {
      setShowIntro(false);
    }
  }, [reducedMotion]);

  // Escape exits 360° Free Orbit cleanly
  useEffect(() => {
    if (!exploreMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !selectedProject) {
        setExploreMode(false);
        setCameraOverride(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exploreMode, selectedProject]);

  // Frame-accurate GSAP ScrollTrigger mapping real DOM section anchors -> 3D spline progress
  useEffect(() => {
    const computeProgress = (scrollY: number) => {
      const positions = CAMERA_ANCHORS.map((anchor) => {
        const el = document.getElementById(anchor.id);
        return {
          y: el ? el.offsetTop : 0,
          progress: anchor.progress,
        };
      });

      if (scrollY <= positions[0].y) return 0;
      const last = positions[positions.length - 1];
      if (scrollY >= last.y) return 1;

      for (let i = 0; i < positions.length - 1; i += 1) {
        const a = positions[i];
        const b = positions[i + 1];
        if (scrollY >= a.y && scrollY <= b.y) {
          const span = Math.max(1, b.y - a.y);
          const local = (scrollY - a.y) / span;
          return a.progress + (b.progress - a.progress) * local;
        }
      }
      return 1;
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#flight-corridor',
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? false : 0.85,
        onUpdate: (self) => {
          scrollStateRef.current.progress = computeProgress(self.scroll());
        },
        onRefresh: (self) => {
          scrollStateRef.current.progress = computeProgress(self.scroll());
        },
      });
    }, scrollContainerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleOpenProject = useCallback(
    (project: ProjectItem, triggerEl: HTMLElement | null = null) => {
      if (triggerEl) lastTriggerRef.current = triggerEl;
      setSelectedProject(project);
    },
    []
  );

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 60);
  }, []);

  const handleNavigate = useCallback(
    (id: string) => {
      setExploreMode(false);
      setCameraOverride(null);
      scrollToId(id);
    },
    [scrollToId]
  );

  const handleSelectSector = useCallback(
    (sector: SpatialSector) => {
      if (exploreMode) {
        // In 360° Free Orbit: fly directly to the chosen bearing/world coordinates
        setCameraOverride({
          position: [...sector.camera.position],
          lookAt: [...sector.camera.lookAt],
        });
      } else {
        // In Guided Tour: smoothly warp directly to the section & align the 3D camera
        setCameraOverride(null);
        scrollToId(sector.id);
      }
    },
    [exploreMode, scrollToId]
  );

  const handleToggleExplore = useCallback(() => {
    setSelectedProject(null);
    setCameraOverride(null);
    setExploreMode((prev) => !prev);
  }, []);

  const handleResetOverview = useCallback(() => {
    setSelectedProject(null);
    setExploreMode(true);
    setCameraOverride({
      position: [18, 16, 12],
      lookAt: [0, 0, -26],
    });
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (reducedMotion) return;
    setSelectedProject(null);
    setExploreMode(false);
    setCameraOverride(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    scrollStateRef.current.progress = 0;
    setShowIntro(true);
  }, [reducedMotion]);

  return (
    <div
      ref={scrollContainerRef}
      className="relative min-h-screen overflow-x-clip bg-[#020308] text-slate-100"
    >
      {/* Skip link for keyboard accessibility */}
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#f5f2eb] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:tracking-[0.2em] focus:text-[#020308] focus:uppercase"
      >
        Skip to content
      </a>

      {/* Instant CSS starfield fallback + permanent background if WebGL unavailable */}
      <SpaceFallback reducedMotion={reducedMotion} />

      {/* Lazy-loaded real 3D Solar System canvas */}
      {webglSupported && (
        <Suspense fallback={null}>
          <SpaceCanvas
            scrollStateRef={scrollStateRef}
            projects={PROJECTS}
            selectedProject={selectedProject}
            onSelectProject={(project) => handleOpenProject(project, null)}
            exploreMode={exploreMode}
            cameraOverride={cameraOverride}
            isMobile={isMobile}
            isTouch={isTouch}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      )}

      {/* Desktop cursor glow */}
      <CursorGlow active={!isTouch && !reducedMotion && !exploreMode} />

      {/* Subtle fixed 35mm film grain over the 3D scene for authentic cinema depth */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[6] opacity-[0.028] mix-blend-screen"
      />

      {/* Classic IMAX radial edge vignette framing the starfield & typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[7]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 54%, rgba(2, 3, 8, 0.52) 100%)',
        }}
      />

      {/* Short orbital title-card intro overlay */}
      <RocketIntro
        visible={showIntro}
        onComplete={() => setShowIntro(false)}
        reducedMotion={reducedMotion}
      />

      {/* Minimal top bar */}
      <Navbar
        onNavigate={handleNavigate}
        onReplayIntro={handleReplayIntro}
        exploreMode={exploreMode}
        onToggleExplore={handleToggleExplore}
      />

      {/* Subtle classic chapter progress rail, 1px header line & corner readout */}
      <div className={exploreMode ? 'opacity-0 pointer-events-none transition-opacity duration-500' : 'opacity-100 transition-opacity duration-500'}>
        <ChapterRail onNavigate={handleNavigate} />
      </div>

      {/* Systematic multi-directional 3D Solar System sector map + 360° Free Orbit switch */}
      {webglSupported && (
        <SpatialMapHUD
          exploreMode={exploreMode}
          onToggleExplore={handleToggleExplore}
          onSelectSector={handleSelectSector}
          onResetOverview={handleResetOverview}
        />
      )}

      {/* Soft cozy procedural deep-space ambient soundtrack with volume controls */}
      <AmbientAudio />

      {/* Foreground continuous sections — gracefully fade out during unobstructed 360° Free Orbit */}
      <main
        id="flight-corridor"
        className={`relative z-10 transition-opacity duration-500 ${
          exploreMode ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <HeroSection
          onViewProjects={() => handleNavigate('projects')}
          reducedMotion={reducedMotion}
          isTouch={isTouch}
        />

        {PROJECTS.map((project, idx) => (
          <ProjectPlanetSection
            key={project.id}
            id={PLANET_SECTION_IDS[project.id]}
            project={project}
            align={idx % 2 === 1 ? 'right' : 'left'}
            onInspect={handleOpenProject}
            reducedMotion={reducedMotion}
            isTouch={isTouch}
          />
        ))}

        <AboutSection reducedMotion={reducedMotion} isTouch={isTouch} />

        <SkillsConstellation reducedMotion={reducedMotion} />

        <MissionLogSection reducedMotion={reducedMotion} isTouch={isTouch} />

        <TrainingSection reducedMotion={reducedMotion} isTouch={isTouch} />

        <ContactSection
          onBackToTop={() => handleNavigate('hero')}
          reducedMotion={reducedMotion}
          isTouch={isTouch}
        />
      </main>

      {/* Zoom-in dossier card */}
      <ProjectCardModal
        project={selectedProject}
        onClose={handleCloseProject}
        reducedMotion={reducedMotion}
        isTouch={isTouch}
      />
    </div>
  );
}
