import { motion } from 'framer-motion';
import { ASTRONAUT_ASSET } from '../../config/assets';

interface AstronautSlotProps {
  reducedMotion?: boolean;
}

/**
 * Cinematic orbital astrolabe & eclipse lens reticle.
 * Swap `ASTRONAUT_ASSET` in src/config/assets.ts to drop in a photorealistic Spline/Lottie 3D model.
 */
export function AstronautSlot({ reducedMotion = false }: AstronautSlotProps) {
  return (
    <motion.div
      data-asset-slot="astronaut"
      data-asset-type={ASTRONAUT_ASSET.type}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto flex h-[280px] w-[280px] items-center justify-center sm:h-[360px] sm:w-[360px]"
    >
      {ASTRONAUT_ASSET.type !== 'svg' && ASTRONAUT_ASSET.url ? (
        <div className="relative z-10 h-full w-full overflow-hidden border border-white/15 bg-black/40 backdrop-blur-sm">
          <iframe
            src={ASTRONAUT_ASSET.url}
            title={ASTRONAUT_ASSET.label}
            className="h-full w-full border-0"
          />
        </div>
      ) : (
        <div className="relative flex h-full w-full items-center justify-center">
          {/* Subtle atmospheric eclipse corona */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[210px] w-[210px] rounded-full opacity-55 blur-2xl sm:h-[260px] sm:w-[260px]"
            style={{
              background:
                'radial-gradient(circle at 72% 34%, rgba(255,244,224,0.42) 0%, rgba(140,211,245,0.16) 36%, transparent 66%)',
            }}
          />

          {/* Precision rotating orbital astrolabe SVG */}
          <svg
            viewBox="0 0 360 360"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Minimalist astronomical eclipse and orbital telemetry reticle"
            className="relative z-10 h-full w-full"
          >
            {/* Outer calibrated degree ring */}
            <g className={reducedMotion ? '' : 'reticle-spin-slow'} style={{ transformOrigin: '180px 180px' }}>
              <circle cx="180" cy="180" r="158" stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" />
              <circle
                cx="180"
                cy="180"
                r="150"
                stroke="rgba(232,196,153,0.38)"
                strokeWidth="0.8"
                strokeDasharray="2 14"
              />
              {Array.from({ length: 24 }).map((_, i) => {
                const ang = (i / 24) * Math.PI * 2;
                const x1 = 180 + Math.cos(ang) * 154;
                const y1 = 180 + Math.sin(ang) * 154;
                const x2 = 180 + Math.cos(ang) * (i % 6 === 0 ? 168 : 161);
                const y2 = 180 + Math.sin(ang) * (i % 6 === 0 ? 168 : 161);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={i % 6 === 0 ? 'rgba(232,196,153,0.8)' : 'rgba(255,255,255,0.22)'}
                    strokeWidth="0.9"
                  />
                );
              })}
            </g>

            {/* Inner tilted orbital ellipse */}
            <g className={reducedMotion ? '' : 'reticle-spin-reverse'} style={{ transformOrigin: '180px 180px' }}>
              <ellipse
                cx="180"
                cy="180"
                rx="132"
                ry="54"
                transform="rotate(-24 180 180)"
                stroke="rgba(140,211,245,0.36)"
                strokeWidth="0.8"
              />
              <circle cx="298" cy="128" r="2.6" fill="#f5f2eb" />
            </g>

            {/* Minimal crosshair ticks */}
            <line x1="180" y1="8" x2="180" y2="34" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
            <line x1="180" y1="326" x2="180" y2="352" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
            <line x1="8" y1="180" x2="34" y2="180" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
            <line x1="326" y1="180" x2="352" y2="180" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />

            {/* Stark dark eclipse disc with sunlit crescent limb */}
            <defs>
              <radialGradient id="eclipseRim" cx="72%" cy="32%" r="60%">
                <stop offset="0%" stopColor="#fff8ec" stopOpacity="0.95" />
                <stop offset="28%" stopColor="#8cd3f5" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#020308" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="180" cy="180" r="84" fill="#03050c" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />
            <circle cx="180" cy="180" r="85" stroke="url(#eclipseRim)" strokeWidth="2.2" />
            <circle cx="180" cy="180" r="56" stroke="rgba(255,255,255,0.08)" strokeWidth="0.7" strokeDasharray="3 5" />

            {/* Subtle optical center dot */}
            <circle cx="180" cy="180" r="1.8" fill="#e8c499" />
          </svg>

          {/* Subtle astronomical coordinate tags */}
          <div className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.3em] text-slate-400 uppercase">
            19.54° N · 74.01° E — Akole
          </div>
        </div>
      )}
    </motion.div>
  );
}
