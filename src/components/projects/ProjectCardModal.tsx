import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight, Github, Image as ImageIcon } from 'lucide-react';
import { ProjectItem } from '../../data/portfolio';
import { TiltCard } from '../ui/TiltCard';

interface ProjectCardModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function ProjectCardModal({
  project,
  onClose,
  reducedMotion,
  isTouch,
}: ProjectCardModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.4, ease: EASE_CINEMA }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-lg sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          {/* Razor-sharp cinema dossier aperture reveal */}
          <motion.div
            key={project.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.92,
                    x: project.planet.position[0] >= 0 ? 48 : -48,
                    y: 12,
                  }
            }
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.95,
                    x: project.planet.position[0] >= 0 ? 32 : -32,
                  }
            }
            transition={{ duration: reducedMotion ? 0.15 : 0.55, ease: EASE_CINEMA }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl"
          >
            <TiltCard
              disabled={reducedMotion || isTouch}
              maxTilt={3}
              className="glass-panel hud-frame relative overflow-hidden p-7 sm:p-10"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.26em] uppercase">
                    <span className="text-[#e8c499]">{project.planet.label}</span>
                    <span className="text-slate-400">
                      {project.roleType}
                      {project.eventTag ? ` · ${project.eventTag}` : ''}
                    </span>
                  </div>
                  <h3
                    id="project-modal-title"
                    className="mt-3 font-display text-3xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-4xl"
                  >
                    {project.name}
                  </h3>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close project dossier"
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-white/[0.03] text-slate-200 transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Screenshot Placeholder Slot */}
              <div className="mt-6 overflow-hidden border border-dashed border-white/20 bg-black/50">
                {project.screenshotUrl ? (
                  <img
                    src={project.screenshotUrl}
                    alt={`${project.name} screenshot`}
                    className="h-48 w-full object-cover sm:h-56"
                  />
                ) : (
                  <div className="flex h-44 flex-col items-center justify-center gap-2.5 px-6 text-center sm:h-52">
                    <ImageIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    <p className="font-mono text-[10px] tracking-[0.28em] text-slate-300 uppercase">
                      Visual Plate Placeholder
                    </p>
                    <p className="max-w-xs text-xs text-slate-500">
                      Add screenshot in <code className="text-[#e8c499]">src/config/assets.ts</code>
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-6 font-serif text-xl italic text-[#f5f2eb]">
                {project.summary}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {project.description}
              </p>

              {/* Tech Stack */}
              <div className="mt-6">
                <p className="font-mono text-[10px] tracking-[0.26em] text-slate-500 uppercase">
                  Architecture / Stack
                </p>
                {project.techStack.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#f5f2eb] uppercase"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 font-mono text-[11px] text-slate-400">
                    {project.techNote}
                  </p>
                )}
              </div>

              {/* Action links / placeholders */}
              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-white/10 pt-6">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-[#f5f2eb] bg-[#f5f2eb] px-5 py-2.5 font-mono text-[10px] font-medium tracking-[0.22em] text-[#020308] uppercase transition-colors hover:border-[#e8c499] hover:bg-[#e8c499]"
                  >
                    Live Deployment
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="inline-flex items-center gap-2 border border-dashed border-white/20 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase"
                  >
                    Live URL — Placeholder
                  </span>
                )}

                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-[#f5f2eb] uppercase transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    Repository
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="inline-flex items-center gap-2 border border-dashed border-white/20 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    GitHub — Placeholder
                  </span>
                )}

                <span className="ml-auto hidden font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase sm:inline">
                  ESC to return
                </span>
              </div>
            </TiltCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
