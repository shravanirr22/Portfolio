import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ROCKET_ASSET } from '../../config/assets';

interface RocketIntroProps {
  visible: boolean;
  onComplete: () => void;
  reducedMotion: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function RocketIntro({ visible, onComplete, reducedMotion }: RocketIntroProps) {
  const [stage, setStage] = useState<'count' | 'ignite' | 'title'>('count');
  const [timer, setTimer] = useState('00:02.40');

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      onComplete();
      return;
    }

    setStage('count');
    setTimer('00:02.40');

    const t1 = window.setTimeout(() => setTimer('00:01.20'), 420);
    const t2 = window.setTimeout(() => {
      setTimer('00:00.00');
      setStage('ignite');
    }, 880);
    const t3 = window.setTimeout(() => setStage('title'), 1550);
    const t4 = window.setTimeout(() => onComplete(), 2950);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onComplete();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && !reducedMotion && (
        <motion.div
          key="cinema-intro"
          role="dialog"
          aria-modal="true"
          aria-label="Orbital launch sequence introduction"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: EASE_CINEMA } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#020308]"
        >
          {/* Faint film grain & deep starfield */}
          <div aria-hidden="true" className="css-starfield pointer-events-none absolute inset-0 opacity-45" />
          <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 opacity-[0.04]" />

          {/* Cinema letterbox framing bars */}
          <motion.div
            aria-hidden="true"
            initial={{ y: 0 }}
            exit={{ y: '-100%', transition: { duration: 0.85, ease: EASE_CINEMA } }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[10vh] border-b border-white/10 bg-black"
          />
          <motion.div
            aria-hidden="true"
            initial={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: 0.85, ease: EASE_CINEMA } }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[10vh] border-t border-white/10 bg-black"
          />

          {/* Subtle Skip trigger */}
          <button
            type="button"
            onClick={onComplete}
            autoFocus
            className="absolute right-6 top-[calc(10vh+18px)] z-30 border border-white/25 bg-black/50 px-4 py-1.5 font-mono text-[10px] tracking-[0.28em] text-slate-200 uppercase transition-colors hover:border-[#e8c499] hover:text-[#e8c499] sm:right-10"
          >
            Skip
          </button>

          {/* Precision crosshair axes */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute h-full w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
          </div>

          {/* Anamorphic solar flare streak on ignition */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0.08, opacity: 0 }}
            animate={
              stage === 'count'
                ? { scaleX: 0.2, opacity: 0.25 }
                : stage === 'ignite'
                  ? { scaleX: 1.35, opacity: 0.95 }
                  : { scaleX: 1.1, opacity: 0.35 }
            }
            transition={{ duration: 0.8, ease: EASE_CINEMA }}
            className="pointer-events-none absolute h-[2px] w-full max-w-5xl"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(140,211,245,0.45) 28%, rgba(255,248,236,0.98) 50%, rgba(232,196,153,0.55) 72%, transparent 100%)',
              boxShadow: '0 0 28px rgba(255,244,224,0.65)',
            }}
          />

          {/* Center Aerospace Vector / Drop-in Spline or Lottie slot */}
          <div
            className="relative z-20 flex flex-col items-center justify-center"
            data-asset-slot="rocket"
            data-asset-type={ROCKET_ASSET.type}
          >
            {ROCKET_ASSET.type !== 'svg' && ROCKET_ASSET.url ? (
              <iframe
                src={ROCKET_ASSET.url}
                title={ROCKET_ASSET.label}
                className="h-56 w-56 border-0 bg-transparent"
              />
            ) : (
              <AnimatePresence mode="wait">
                {stage !== 'title' ? (
                  <motion.div
                    key="ascent-vector"
                    initial={{ opacity: 0, y: 12 }}
                    animate={
                      stage === 'ignite'
                        ? { opacity: 1, y: '-42vh', transition: { duration: 0.9, ease: [0.65, 0, 0.35, 1] } }
                        : { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_CINEMA } }
                    }
                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                    className="flex flex-col items-center"
                  >
                    {/* Minimalist monochrome precision launch vehicle silhouette */}
                    <svg
                      width="36"
                      height="112"
                      viewBox="0 0 36 112"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M18 4C15.2 14 14 26 14 38V68H22V38C22 26 20.8 14 18 4Z"
                        fill="#f5f2eb"
                      />
                      <path d="M14 54L8 68H14V54Z" fill="#94a3b8" />
                      <path d="M22 54L28 68H22V54Z" fill="#94a3b8" />
                      <line x1="18" y1="68" x2="18" y2="112" stroke="url(#exhaustLine)" strokeWidth="2.5" />
                      <defs>
                        <linearGradient id="exhaustLine" x1="18" y1="68" x2="18" y2="112" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#fff8ec" />
                          <stop offset="0.45" stopColor="#e8c499" stopOpacity="0.85" />
                          <stop offset="1" stopColor="#e8c499" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </motion.div>
                ) : (
                  <motion.div
                    key="title-card"
                    initial={{ opacity: 0, letterSpacing: '0.52em' }}
                    animate={{ opacity: 1, letterSpacing: '0.32em' }}
                    transition={{ duration: 0.9, ease: EASE_CINEMA }}
                    className="px-6 text-center"
                  >
                    <p className="font-mono text-[10px] tracking-[0.38em] text-[#e8c499] uppercase">
                      Orbit Established
                    </p>
                    <h2 className="mt-3 font-display text-2xl font-light text-[#f5f2eb] uppercase sm:text-4xl">
                      Shravani Rathod
                    </h2>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>

          {/* Crisp aerospace telemetry footer */}
          <div className="absolute bottom-[calc(10vh+22px)] z-20 flex flex-col items-center gap-1.5 text-center">
            <span className="font-mono text-[11px] tracking-[0.32em] text-slate-300 tabular-nums uppercase">
              {stage === 'count' ? `T-${timer}` : stage === 'ignite' ? 'MAIN ENGINE IGNITION' : 'ENTERING TELEMETRY'}
            </span>
            <span className="font-mono text-[9px] tracking-[0.34em] text-slate-500 uppercase">
              19.54° N · 74.01° E — Akole, India
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
