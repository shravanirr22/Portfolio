import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { TiltCard } from '../components/ui/TiltCard';
import { MagneticButton } from '../components/ui/MagneticButton';

interface ContactSectionProps {
  onBackToTop: () => void;
  reducedMotion: boolean;
  isTouch: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function ContactSection({
  onBackToTop,
  reducedMotion,
  isTouch,
}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="nebula-seam-mask relative px-5 pb-16 pt-28 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-5xl">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
        >
          <TiltCard
            disabled={reducedMotion || isTouch}
            maxTilt={2.5}
            className="glass-panel hud-frame relative overflow-hidden p-10 text-center sm:p-16"
          >
            {/* Subtle radio wave horizon arcs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e8c499]/[0.08]"
            />

            <div className="relative">
              <div className="inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#e8c499] uppercase">
                <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
                Open Frequency
                <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
              </div>

              <h2
                id="contact-heading"
                className="mt-5 font-display text-4xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-6xl"
              >
                Send a <span className="font-serif italic text-[#e8c499]">signal</span>
              </h2>

              <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-300">
                Available for internships, collaborative engineering, and conversations about new ideas.
              </p>

              {/* Email actions */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <MagneticButton
                  href={`mailto:${PROFILE.email}`}
                  disabledMotion={reducedMotion || isTouch}
                  strength={0.18}
                  className="inline-flex items-center gap-2.5 border border-[#f5f2eb] bg-[#f5f2eb] px-8 py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] text-[#020308] uppercase transition-colors hover:border-[#e8c499] hover:bg-[#e8c499]"
                >
                  {PROFILE.email}
                </MagneticButton>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-2 border border-white/25 bg-black/40 px-6 py-3.5 font-mono text-[11px] tracking-[0.22em] text-[#f5f2eb] uppercase transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#e8c499]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <span className="sr-only" aria-live="polite">
                {copied ? 'Email address copied to clipboard' : ''}
              </span>

              {/* Architectural social links */}
              <div className="mx-auto mt-12 grid max-w-xl grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between border border-white/15 bg-black/35 px-5 py-4 text-left transition-colors hover:border-[#e8c499]"
                >
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.26em] text-slate-400 uppercase">
                      LinkedIn
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#f5f2eb]">
                      {PROFILE.linkedinLabel}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-[#e8c499]" aria-hidden="true" />
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between border border-white/15 bg-black/35 px-5 py-4 text-left transition-colors hover:border-[#e8c499]"
                >
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.26em] text-slate-400 uppercase">
                      GitHub
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#f5f2eb]">
                      {PROFILE.githubLabel}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-colors group-hover:text-[#e8c499]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </TiltCard>
        </motion.div>

        {/* Minimal cinema closing credits footer */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[10px] tracking-[0.24em] text-slate-500 uppercase sm:flex-row">
          <p>
            © {new Date().getFullYear()} {PROFILE.name} — {PROFILE.location}
          </p>

          <button
            type="button"
            onClick={onBackToTop}
            className="inline-flex items-center gap-2 text-slate-300 transition-colors hover:text-[#e8c499]"
          >
            Return to top
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}
