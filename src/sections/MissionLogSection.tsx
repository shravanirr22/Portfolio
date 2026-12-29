import { motion } from 'framer-motion';
import { MISSION_LOG } from '../data/portfolio';
import { TiltCard } from '../components/ui/TiltCard';

interface MissionLogSectionProps {
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function MissionLogSection({
  reducedMotion,
  isTouch,
}: MissionLogSectionProps) {
  return (
    <section
      id="mission-log"
      aria-labelledby="mission-log-heading"
      className="nebula-seam-mask relative px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.85, ease: EASE_CINEMA }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#e8c499] uppercase">
            <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
            Chapter 06
            <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
          </div>
          <h2
            id="mission-log-heading"
            className="mt-4 font-display text-4xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-5xl"
          >
            Mission <span className="font-serif italic text-[#e8c499]">Log</span>
          </h2>
        </motion.div>

        <div className="relative mt-16">
          {/* Hairline vertical meridian */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-4 top-2 w-px bg-gradient-to-b from-transparent via-white/25 to-transparent md:left-1/2 md:-translate-x-1/2"
          />

          <ol className="space-y-8 md:space-y-12">
            {MISSION_LOG.map((entry, idx) => {
              const isRight = idx % 2 === 1;

              return (
                <li
                  key={entry.id}
                  className="relative grid grid-cols-1 md:grid-cols-2 md:gap-12"
                >
                  {/* Diamond precision epoch marker */}
                  <div
                    aria-hidden="true"
                    className="absolute left-4 top-8 z-10 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-[#e8c499] bg-[#020308] md:left-1/2"
                  />

                  <motion.div
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: 22, x: isRight ? 16 : -16 }
                    }
                    whileInView={{ opacity: 1, y: 0, x: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{
                      duration: 0.78,
                      delay: reducedMotion ? 0 : idx * 0.05,
                      ease: EASE_CINEMA,
                    }}
                    className={`pl-10 md:pl-0 ${
                      isRight ? 'md:col-start-2 md:pl-4' : 'md:col-start-1 md:pr-4'
                    }`}
                  >
                    <TiltCard
                      disabled={reducedMotion || isTouch}
                      maxTilt={3.5}
                      className="glass-panel hud-frame p-6 sm:p-7"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.22em] uppercase">
                        <span style={{ color: entry.accent }}>{entry.tag}</span>
                        <span className="text-slate-400">{entry.status}</span>
                      </div>

                      <h3 className="mt-4 font-display text-2xl font-light tracking-[-0.01em] text-[#f5f2eb]">
                        {entry.title}
                      </h3>

                      <p className="mt-1.5 font-serif text-lg italic text-slate-300">
                        {entry.subtitle}
                      </p>
                    </TiltCard>
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
