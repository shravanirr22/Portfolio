import { motion } from 'framer-motion';
import { BEYOND_CODE, PROFILE } from '../data/portfolio';
import { TiltCard } from '../components/ui/TiltCard';

interface AboutSectionProps {
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function AboutSection({ reducedMotion, isTouch }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="nebula-seam-mask relative flex min-h-[84vh] items-center px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
        >
          <TiltCard
            disabled={reducedMotion || isTouch}
            maxTilt={3}
            className="glass-panel hud-frame p-8 sm:p-14"
          >
            <div className="grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
              <div>
                <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#e8c499] uppercase">
                  <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
                  Chapter 04
                </div>
                <h2
                  id="about-heading"
                  className="mt-4 font-display text-4xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-5xl"
                >
                  About <span className="font-serif italic text-[#e8c499]">Me</span>
                </h2>
                <p className="mt-5 font-mono text-[10px] tracking-[0.26em] text-slate-500 uppercase">
                  {PROFILE.location}
                </p>
              </div>

              <div className="flex flex-col justify-between gap-8">
                <p className="font-serif text-2xl font-normal leading-snug text-[#f5f2eb] sm:text-[1.95rem] sm:leading-[1.35]">
                  {PROFILE.about}
                </p>

                <div className="border-t border-white/10 pt-6">
                  <p className="font-mono text-[10px] tracking-[0.28em] text-slate-500 uppercase">
                    Beyond Code
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                    {BEYOND_CODE.map((item, idx) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-slate-200 uppercase"
                      >
                        <span className="text-[#e8c499]">0{idx + 1}</span>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
}
