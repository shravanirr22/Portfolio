import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { RESUME_URL } from '../config/assets';
import { MagneticButton } from '../components/ui/MagneticButton';
import { AstronautSlot } from '../components/media/AstronautSlot';

interface HeroSectionProps {
  onViewProjects: () => void;
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function HeroSection({
  onViewProjects,
  reducedMotion,
  isTouch,
}: HeroSectionProps) {
  const reveal = (delay: number) => ({
    initial: reducedMotion ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reducedMotion ? 0.18 : 1.0,
      delay: reducedMotion ? 0 : delay,
      ease: EASE_CINEMA,
    },
  });

  const parts = PROFILE.name.split(' ');
  const firstTwo = parts.slice(0, 2).join(' ');
  const lastName = parts.slice(2).join(' ');

  return (
    <section
      id="hero"
      aria-label="Hero introduction"
      className="relative flex min-h-screen flex-col justify-center px-5 pb-20 pt-28 sm:px-8 lg:px-12"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.22fr_0.78fr] lg:gap-10">
        {/* Monumental Cinema Title Column */}
        <div className="relative z-10">
          <motion.div
            {...reveal(0.08)}
            className="flex items-center gap-4 font-mono text-[10px] tracking-[0.34em] text-[#e8c499] uppercase"
          >
            <span className="h-px w-10 bg-[#e8c499]/70" aria-hidden="true" />
            <span>{PROFILE.location}</span>
          </motion.div>

          <motion.h1
            {...reveal(0.2)}
            className="mt-6 font-display text-[2.9rem] font-light leading-[0.98] tracking-[-0.03em] text-[#f5f2eb] sm:text-7xl lg:text-[5.5rem]"
          >
            <span className="text-metallic block">{firstTwo}</span>
            <span className="mt-1 block font-serif text-[1.12em] font-normal italic tracking-[-0.01em] text-[#e8c499]">
              {lastName}
            </span>
          </motion.h1>

          <motion.div
            {...reveal(0.32)}
            className="mt-7 flex items-center gap-5"
          >
            <div className="h-px w-16 bg-white/20" aria-hidden="true" />
            <p className="font-mono text-xs tracking-[0.26em] text-slate-300 uppercase sm:text-[13px]">
              {PROFILE.title}
            </p>
          </motion.div>

          <motion.div
            {...reveal(0.44)}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              onClick={onViewProjects}
              disabledMotion={reducedMotion || isTouch}
              strength={0.2}
              className="inline-flex items-center gap-3 border border-[#f5f2eb] bg-[#f5f2eb] px-8 py-3.5 font-mono text-[11px] font-medium tracking-[0.24em] text-[#020308] uppercase transition-colors hover:border-[#e8c499] hover:bg-[#e8c499]"
            >
              View Projects
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </MagneticButton>

            <MagneticButton
              href={RESUME_URL}
              target="_blank"
              rel="noreferrer"
              disabledMotion={reducedMotion || isTouch}
              strength={0.2}
              ariaLabel="Open Resume PDF placeholder"
              className="inline-flex items-center gap-2.5 border border-white/25 bg-black/35 px-8 py-3.5 font-mono text-[11px] font-medium tracking-[0.24em] text-[#f5f2eb] uppercase backdrop-blur-md transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
            >
              Resume
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </MagneticButton>
          </motion.div>

          <motion.p
            {...reveal(0.56)}
            className="mt-5 font-mono text-[10px] tracking-[0.22em] text-slate-500 uppercase"
          >
            Resume file placeholder — <span className="text-slate-400">/resume.pdf</span>
          </motion.p>
        </div>

        {/* Eclipse Astrolabe / Drop-in 3D Slot */}
        <div className="relative z-10 flex items-center justify-center lg:justify-end">
          <AstronautSlot reducedMotion={reducedMotion} />
        </div>
      </div>

      {/* Minimal vertical scroll cue */}
      <motion.button
        type="button"
        onClick={onViewProjects}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.85, duration: 0.9, ease: EASE_CINEMA }}
        className="group absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-slate-400 transition-colors hover:text-[#e8c499]"
        aria-label="Scroll to Object 01 KrishiSanjivani"
      >
        <span className="font-mono text-[9px] tracking-[0.34em] uppercase">
          Descend into orbit
        </span>
        <span className="relative h-10 w-px overflow-hidden bg-white/20">
          <motion.span
            animate={reducedMotion ? undefined : { y: ['-100%', '200%'] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="block h-1/2 w-full bg-[#e8c499]"
          />
        </span>
      </motion.button>
    </section>
  );
}
