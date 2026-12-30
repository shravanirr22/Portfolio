import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, X, Globe, RotateCcw } from 'lucide-react';
import type { CameraTargetOverride } from '../space/SpaceCanvas';

export interface SpatialSector {
  id: string;
  code: string;
  label: string;
  bearing: string;
  /** Position on 160x160 SVG radar map */
  rx: number;
  ry: number;
  color: string;
  /** Exact 3D camera warp vantage when navigating in Free-Orbit mode */
  camera: CameraTargetOverride;
}

export const SPATIAL_SECTORS: SpatialSector[] = [
  {
    id: 'hero',
    code: '01',
    label: 'Solar Core',
    bearing: 'CTR',
    rx: 80,
    ry: 80,
    color: '#fff4e0',
    camera: { position: [-0.35, 0.3, 6.2], lookAt: [1.15, -0.05, -13.6] },
  },
  {
    id: 'projects',
    code: '02',
    label: 'Earth · Krishi',
    bearing: 'E',
    rx: 112,
    ry: 74,
    color: '#6bb6ff',
    camera: { position: [0.45, 0.12, -5.8], lookAt: [3.1, -0.1, -13.6] },
  },
  {
    id: 'project-phishguard',
    code: '03',
    label: 'Saturn · Phish',
    bearing: 'W',
    rx: 38,
    ry: 74,
    color: '#e6cfa0',
    camera: { position: [-0.15, 1.35, -18.2], lookAt: [-3.4, 0.26, -28] },
  },
  {
    id: 'project-farmrent',
    code: '04',
    label: 'Mars · FarmRent',
    bearing: 'SE',
    rx: 120,
    ry: 118,
    color: '#d97c54',
    camera: { position: [0.35, 0.3, -34.2], lookAt: [3.0, 0.12, -42] },
  },
  {
    id: 'about',
    code: '05',
    label: 'About',
    bearing: 'N',
    rx: 80,
    ry: 24,
    color: '#f5f2eb',
    camera: { position: [0, 12, -8], lookAt: [0, 0, -28] },
  },
  {
    id: 'skills',
    code: '06',
    label: 'Star Atlas',
    bearing: 'NE',
    rx: 120,
    ry: 38,
    color: '#8cd3f5',
    camera: { position: [14, 10, -24], lookAt: [0, 0, -26] },
  },
  {
    id: 'mission-log',
    code: '07',
    label: 'Mission Log',
    bearing: 'SW',
    rx: 42,
    ry: 120,
    color: '#e8c499',
    camera: { position: [-16, 8, -32], lookAt: [0, 0, -26] },
  },
  {
    id: 'training',
    code: '08',
    label: 'Training',
    bearing: 'S',
    rx: 80,
    ry: 136,
    color: '#cbd5e1',
    camera: { position: [0, 4, -56], lookAt: [0, 0, -26] },
  },
  {
    id: 'contact',
    code: '09',
    label: 'Signal',
    bearing: 'NW',
    rx: 42,
    ry: 38,
    color: '#e8c499',
    camera: { position: [22, 18, 8], lookAt: [0, 0, -26] },
  },
];

interface SpatialMapHUDProps {
  exploreMode: boolean;
  onToggleExplore: () => void;
  onSelectSector: (sector: SpatialSector) => void;
  onResetOverview: () => void;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function SpatialMapHUD({
  exploreMode,
  onToggleExplore,
  onSelectSector,
  onResetOverview,
}: SpatialMapHUDProps) {
  const [open, setOpen] = useState(false);
  const [hoveredSector, setHoveredSector] = useState<SpatialSector | null>(null);

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-2.5 sm:bottom-6 sm:left-6">
      {/* Popover Systematic 3D Sector Radar */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="spatial-radar"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.32, ease: EASE_CINEMA }}
            role="dialog"
            aria-label="Solar System multi-directional navigation map"
            className="glass-panel hud-frame w-[272px] p-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="font-mono text-[10px] tracking-[0.26em] text-[#e8c499] uppercase">
                Sector Map · 360°
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close sector map"
                className="text-slate-400 transition-colors hover:text-[#f5f2eb]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Radial orbital compass */}
            <div className="relative mx-auto mt-3 flex justify-center">
              <svg
                viewBox="0 0 160 160"
                className="h-[190px] w-[190px]"
                role="group"
                aria-label="Interactive Solar System directional radar"
              >
                {/* Concentric orbital shells */}
                <circle cx="80" cy="80" r="24" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.7" />
                <circle cx="80" cy="80" r="46" fill="none" stroke="rgba(232,196,153,0.16)" strokeWidth="0.7" strokeDasharray="2 4" />
                <circle cx="80" cy="80" r="66" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.7" />

                {/* Cardinal axes */}
                <line x1="80" y1="6" x2="80" y2="154" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" />
                <line x1="6" y1="80" x2="154" y2="80" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" />
                <text x="80" y="10" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="JetBrains Mono">N</text>
                <text x="80" y="156" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="JetBrains Mono">S</text>
                <text x="154" y="82.5" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="JetBrains Mono">E</text>
                <text x="6" y="82.5" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="JetBrains Mono">W</text>

                {/* Systematic clickable sector waypoints */}
                {SPATIAL_SECTORS.map((s) => {
                  const isHover = hoveredSector?.id === s.id;
                  return (
                    <g
                      key={s.id}
                      transform={`translate(${s.rx}, ${s.ry})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Jump ${s.bearing} to ${s.label}`}
                      onMouseEnter={() => setHoveredSector(s)}
                      onMouseLeave={() => setHoveredSector(null)}
                      onFocus={() => setHoveredSector(s)}
                      onBlur={() => setHoveredSector(null)}
                      onClick={() => {
                        onSelectSector(s);
                        if (!exploreMode) setOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectSector(s);
                          if (!exploreMode) setOpen(false);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <circle r="11" fill="transparent" />
                      {isHover && (
                        <circle r="8" fill={s.color} opacity="0.22" />
                      )}
                      <circle
                        r={isHover ? 4.4 : 3.2}
                        fill={s.color}
                        stroke="#020308"
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Live readout + quick 3D overview */}
            <div className="mt-1 border-t border-white/10 pt-2.5">
              <p className="min-h-[16px] font-mono text-[10px] tracking-[0.18em] text-slate-300 uppercase">
                {hoveredSector
                  ? `${hoveredSector.bearing} // ${hoveredSector.label}`
                  : 'Select N / E / S / W to warp'}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onResetOverview}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 border border-white/15 bg-black/40 px-2.5 py-1.5 font-mono text-[9px] tracking-[0.2em] text-slate-200 uppercase transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Solar View
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live guidance toast when inside unobstructed 360° Free Orbit */}
      <AnimatePresence>
        {exploreMode && (
          <motion.div
            key="orbit-hint"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.25 }}
            className="hidden border border-white/15 bg-black/60 px-3 py-1.5 font-mono text-[9px] tracking-[0.24em] text-slate-300 uppercase backdrop-blur-md sm:block"
          >
            Drag to orbit · Scroll to zoom · Right-drag to pan · Click planet
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact control dock */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="glass-pill inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[10px] tracking-[0.22em] text-[#f5f2eb] uppercase transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
        >
          <Compass className="h-3.5 w-3.5 text-[#e8c499]" aria-hidden="true" />
          Map
        </button>

        <button
          type="button"
          onClick={onToggleExplore}
          aria-pressed={exploreMode}
          className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[10px] tracking-[0.22em] uppercase backdrop-blur-md transition-colors ${
            exploreMode
              ? 'border-[#e8c499] bg-[#e8c499] text-[#020308]'
              : 'border-white/15 bg-black/55 text-[#f5f2eb] hover:border-[#e8c499] hover:text-[#e8c499]'
          }`}
        >
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          {exploreMode ? 'Exit 360°' : 'Explore 360°'}
        </button>
      </div>
    </div>
  );
}
