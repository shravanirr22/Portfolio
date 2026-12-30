import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { PROFILE } from '../../data/portfolio';
import { RESUME_URL } from '../../config/assets';

interface NavbarProps {
  onNavigate: (id: string) => void;
  onReplayIntro: () => void;
  exploreMode: boolean;
  onToggleExplore: () => void;
}

export function Navbar({
  onNavigate,
  onReplayIntro,
  exploreMode,
  onToggleExplore,
}: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#020308]/55 backdrop-blur-xl">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <button
          type="button"
          onClick={() => onNavigate('hero')}
          className="group flex items-center gap-3 text-left"
        >
          <span className="h-2 w-2 rounded-full bg-[#e8c499] transition-transform duration-300 group-hover:scale-125" aria-hidden="true" />
          <span className="font-mono text-[11px] font-medium tracking-[0.26em] text-[#f5f2eb] uppercase">
            {PROFILE.firstName} <span className="hidden text-slate-500 sm:inline">/ Portfolio</span>
          </span>
        </button>

        <div className="flex items-center gap-4 sm:gap-7">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="font-mono text-[10px] tracking-[0.22em] text-slate-300 uppercase transition-colors hover:text-[#e8c499]"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hidden font-mono text-[10px] tracking-[0.22em] text-slate-300 uppercase transition-colors hover:text-[#e8c499] md:inline-flex"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('skills')}
            className="hidden font-mono text-[10px] tracking-[0.22em] text-slate-300 uppercase transition-colors hover:text-[#e8c499] sm:inline-flex"
          >
            Skills
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mission-log')}
            className="hidden font-mono text-[10px] tracking-[0.22em] text-slate-300 uppercase transition-colors hover:text-[#e8c499] lg:inline-flex"
          >
            Mission
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="font-mono text-[10px] tracking-[0.22em] text-slate-300 uppercase transition-colors hover:text-[#e8c499]"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={onToggleExplore}
            aria-pressed={exploreMode}
            className={`hidden font-mono text-[10px] tracking-[0.22em] uppercase transition-colors md:inline-flex ${
              exploreMode ? 'text-[#e8c499]' : 'text-slate-300 hover:text-[#e8c499]'
            }`}
          >
            {exploreMode ? 'Tour' : '360°'}
          </button>
          <button
            type="button"
            onClick={onReplayIntro}
            title="Replay intro sequence"
            aria-label="Replay intro sequence"
            className="hidden text-slate-400 transition-colors hover:text-[#f5f2eb] xl:inline-flex"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 border border-white/25 bg-[#f5f2eb] px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#020308] uppercase transition-colors hover:border-[#e8c499] hover:bg-[#e8c499]"
          >
            Resume
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </nav>
    </header>
  );
}
