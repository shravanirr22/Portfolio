import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Crosshair } from 'lucide-react';
import { ProjectItem } from '../data/portfolio';
import { TiltCard } from '../components/ui/TiltCard';
import { MagneticButton } from '../components/ui/MagneticButton';

interface ProjectPlanetSectionProps {
  id: string;
  project: ProjectItem;
  align?: 'left' | 'right';
  onInspect: (project: ProjectItem, triggerEl: HTMLElement | null) => void;
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function ProjectPlanetSection({
  id,
  project,
  align = 'left',
  onInspect,
  reducedMotion,
  isTouch,
}: ProjectPlanetSectionProps) {
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const cardOnRight = align === 'right';

  return (
    <section
      id={id}
      aria-label={`Project ${project.name}`}
      className="nebula-seam-mask relative flex min-h-[116vh] items-center px-5 py-24 sm:px-8 lg:px-12"
    >
      <div
        className={`mx-auto grid w-full max-w-7xl items-center gap-10 ${
          cardOnRight
            ? 'lg:grid-cols-[1.08fr_0.92fr]'
            : 'lg:grid-cols-[0.92fr_1.08fr]'
        }`}
      >
        {/* Architectural Obsidian Dossier Card */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className={`relative z-10 ${cardOnRight ? 'lg:order-2' : 'lg:order-1'}`}
        >
          <TiltCard
            disabled={reducedMotion || isTouch}
            maxTilt={4}
            className="glass-panel hud-frame p-7 sm:p-10"
          >
            <div className="relative">
              {/* Top classification hairline */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[10px] tracking-[0.26em] uppercase">
                <span className="text-[#e8c499]">{project.planet.label}</span>
                <span className="text-slate-400">
                  {project.roleType}
                  {project.eventTag ? ` · ${project.eventTag}` : ''}
                </span>
              </div>

              <h2 className="mt-6 font-display text-3xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-5xl">
                {project.name}
              </h2>

              <p className="mt-2 font-serif text-xl italic text-slate-200 sm:text-2xl">
                {project.summary}
              </p>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300/90">
                {project.description}
              </p>

              {/* Verified stack items only */}
              {project.techStack.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="border border-white/15 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#f5f2eb] uppercase"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-white/10 pt-6">
                <MagneticButton
                  disabledMotion={reducedMotion || isTouch}
                  strength={0.18}
                  onClick={() => onInspect(project, triggerBtnRef.current)}
                  className="inline-flex items-center gap-2.5 border border-[#f5f2eb] bg-[#f5f2eb] px-6 py-3 font-mono text-[10px] font-medium tracking-[0.24em] text-[#020308] uppercase transition-colors hover:border-[#e8c499] hover:bg-[#e8c499]"
                >
                  Open Dossier
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </MagneticButton>

                <span className="font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
                  Media: Placeholder
                </span>
              </div>
            </div>
          </TiltCard>
        </motion.div>

        {/* Minimal reticle target aligned directly over the real 3D planet */}
        <div
          className={`relative z-10 flex min-h-[260px] flex-col items-center justify-center lg:min-h-[440px] ${
            cardOnRight ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          <button
            ref={triggerBtnRef}
            type="button"
            onClick={() => onInspect(project, triggerBtnRef.current)}
            aria-label={`Inspect ${project.name} dossier`}
            className="group flex h-60 w-60 flex-col items-center justify-end border border-transparent p-4 text-center transition-all hover:border-white/15 sm:h-80 sm:w-80"
          >
            <span className="inline-flex items-center gap-2 border border-white/20 bg-black/55 px-4 py-2 font-mono text-[10px] tracking-[0.26em] text-slate-200 uppercase backdrop-blur-md transition-colors group-hover:border-[#e8c499] group-hover:text-[#e8c499]">
              <Crosshair className="h-3 w-3" aria-hidden="true" />
              Inspect Object
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
