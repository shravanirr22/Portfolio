import { motion } from 'framer-motion';
import {
  CERTIFICATIONS,
  EDUSKILLS_INTERNSHIPS,
  TrainingItem,
} from '../data/portfolio';
import { TiltCard } from '../components/ui/TiltCard';

interface TrainingSectionProps {
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

function TrainingCard({
  item,
  index,
  reducedMotion,
  isTouch,
  featured = false,
}: {
  item: TrainingItem;
  index: number;
  reducedMotion: boolean;
  isTouch: boolean;
  featured?: boolean;
}) {
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.72,
        delay: reducedMotion ? 0 : index * 0.04,
        ease: EASE_CINEMA,
      }}
    >
      <TiltCard
        disabled={reducedMotion || isTouch}
        maxTilt={4}
        className="glass-panel hud-frame flex h-full flex-col justify-between p-6 sm:p-7"
      >
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.24em] uppercase">
            <span className="text-slate-500">0{index + 1}</span>
            <span style={{ color: item.accent }}>
              {featured ? 'Certification' : 'Virtual Internship'}
            </span>
          </div>

          <h3 className="mt-5 font-display text-2xl font-light text-[#f5f2eb]">
            {item.title}
          </h3>
          <p className="mt-1.5 font-serif text-lg italic text-slate-300">
            {item.provider}
          </p>
        </div>

        <div className="mt-6 border-t border-white/10 pt-3.5 font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
          {item.certificateUrl ? (
            <a
              href={item.certificateUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#e8c499] hover:underline"
            >
              View Credential
            </a>
          ) : (
            <span>Credential — Placeholder</span>
          )}
        </div>
      </TiltCard>
    </motion.div>
  );
}

export function TrainingSection({
  reducedMotion,
  isTouch,
}: TrainingSectionProps) {
  return (
    <section
      id="training"
      aria-labelledby="training-heading"
      className="nebula-seam-mask relative px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.85, ease: EASE_CINEMA }}
        >
          <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#e8c499] uppercase">
            <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
            Chapter 07
          </div>
          <h2
            id="training-heading"
            className="mt-4 font-display text-4xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-5xl"
          >
            Training &amp; <span className="font-serif italic text-[#e8c499]">Certifications</span>
          </h2>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EDUSKILLS_INTERNSHIPS.map((item, idx) => (
            <TrainingCard
              key={item.id}
              item={item}
              index={idx}
              reducedMotion={reducedMotion}
              isTouch={isTouch}
            />
          ))}

          {CERTIFICATIONS.map((item, idx) => (
            <TrainingCard
              key={item.id}
              item={item}
              index={EDUSKILLS_INTERNSHIPS.length + idx}
              reducedMotion={reducedMotion}
              isTouch={isTouch}
              featured
            />
          ))}
        </div>
      </div>
    </section>
  );
}
