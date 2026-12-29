import { useEffect, useState } from 'react';

interface ChapterItem {
  id: string;
  num: string;
  label: string;
}

const CHAPTERS: ChapterItem[] = [
  { id: 'hero', num: '01', label: 'Orbit' },
  { id: 'projects', num: '02', label: 'KrishiSanjivani' },
  { id: 'project-phishguard', num: '03', label: 'PhishGuard' },
  { id: 'project-farmrent', num: '04', label: 'FarmRent' },
  { id: 'about', num: '05', label: 'About' },
  { id: 'skills', num: '06', label: 'Star Atlas' },
  { id: 'mission-log', num: '07', label: 'Mission Log' },
  { id: 'contact', num: '08', label: 'Signal' },
];

interface ChapterRailProps {
  onNavigate: (id: string) => void;
}

/**
 * Subtle classic cinema progress rail + bottom-right chapter readout (desktop xl+)
 * plus a razor 1px scroll progress bar beneath the top header on all screens.
 */
export function ChapterRail({ onNavigate }: ChapterRailProps) {
  const [activeId, setActiveId] = useState<string>('hero');
  const [scrollPct, setScrollPct] = useState<number>(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollPct(pct);

      // Highlight the chapter whose top is closest above the viewport center
      const probe = window.scrollY + window.innerHeight * 0.42;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= probe) {
          current = ch.id;
        }
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const activeChapter =
    CHAPTERS.find((c) => c.id === activeId) ?? CHAPTERS[0];

  return (
    <>
      {/* 1px hairline film progress indicator tucked cleanly beneath the Navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 z-40 h-px bg-white/[0.04]"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#e8c499]/70 via-[#f5f2eb]/90 to-[#8cd3f5]/75 will-change-transform"
          style={{ transform: `scaleX(${scrollPct})` }}
        />
      </div>

      {/* Left margin editorial chapter index (xl desktop only) */}
      <nav
        aria-label="Chapter index"
        className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-start gap-2.5 xl:flex"
      >
        {CHAPTERS.map((ch) => {
          const isActive = ch.id === activeId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onNavigate(ch.id)}
              aria-current={isActive ? 'true' : undefined}
              aria-label={`Jump to chapter ${ch.num} ${ch.label}`}
              className="group flex items-center gap-2.5 py-0.5 text-left"
            >
              <span
                className={`block h-px transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-[#e8c499]'
                    : 'w-2.5 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
                }`}
                aria-hidden="true"
              />
              <span
                className={`font-mono text-[9px] tracking-[0.26em] uppercase transition-all duration-300 ${
                  isActive
                    ? 'text-[#e8c499] opacity-100'
                    : 'text-slate-400 opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.num}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Whisper-quiet bottom-right telemetry slate (xl desktop only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-6 right-8 z-30 hidden items-center gap-3 font-mono text-[9px] tracking-[0.3em] text-slate-400/80 uppercase xl:flex"
      >
        <span className="tabular-nums text-[#e8c499]">
          {activeChapter.num} / 0{CHAPTERS.length}
        </span>
        <span className="h-px w-5 bg-white/25" />
        <span>{activeChapter.label}</span>
      </div>
    </>
  );
}
