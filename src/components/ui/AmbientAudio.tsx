import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, SlidersHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Cozy, ultra-gentle procedural deep-space ambient soundtrack using the Web Audio API.
 * - Zero external audio files, zero broken links, zero copyright risk.
 * - Warm slow-breathing harmonic pad (Cmaj9 -> Am9 -> Fmaj7 -> G6sus4)
 *   with occasional distant soft crystalline chime overtones.
 * - Defaults to a soft low volume (18%) and fades smoothly with zero clicks.
 */

const CHORD_VOICINGS: number[][] = [
  [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
  [110.0, 130.81, 164.81, 196.0, 246.94], // Am9
  [87.31, 130.81, 164.81, 220.0, 261.63], // Fmaj7
  [98.0, 146.83, 164.81, 196.0, 246.94], // G6
];

const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77];

const DEFAULT_VOLUME = 0.18;

export function AmbientAudio() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [showSlider, setShowSlider] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const chordTimerRef = useRef<number | null>(null);
  const chimeTimerRef = useRef<number | null>(null);
  const chordIdxRef = useRef(0);
  const activeNodesRef = useRef<AudioNode[]>([]);
  const userMutedRef = useRef(false);
  const startedRef = useRef(false);
  const volumeRef = useRef(DEFAULT_VOLUME);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const clearTimers = () => {
    if (chordTimerRef.current !== null) {
      window.clearInterval(chordTimerRef.current);
      chordTimerRef.current = null;
    }
    if (chimeTimerRef.current !== null) {
      window.clearInterval(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
  };

  const stopPad = () => {
    clearTimers();
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.85);
      window.setTimeout(() => {
        activeNodesRef.current.forEach((n) => {
          try {
            if ('stop' in n && typeof n.stop === 'function') {
              (n as OscillatorNode).stop();
            }
            n.disconnect();
          } catch {
            // already stopped
          }
        });
        activeNodesRef.current = [];
      }, 950);
    }
    setPlaying(false);
  };

  const playChord = (ctx: AudioContext, dest: AudioNode, freqs: number[]) => {
    const now = ctx.currentTime;
    const duration = 9.8;

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = 'sine';
      subOsc.type = 'triangle';
      // Whisper-subtle analog detune for warm cozy width
      const detune = (i - 2) * 3.5;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      subOsc.frequency.setValueAtTime(freq * 0.5, now);
      subOsc.detune.setValueAtTime(-detune, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.linearRampToValueAtTime(680, now + duration * 0.45);
      filter.frequency.linearRampToValueAtTime(340, now + duration);

      const peak = i === 0 ? 0.14 : 0.085;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 3.2);
      env.gain.setValueAtTime(peak * 0.92, now + duration - 3.4);
      env.gain.linearRampToValueAtTime(0.0001, now + duration);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.16, now);

      osc.connect(filter);
      subOsc.connect(subGain);
      subGain.connect(filter);
      filter.connect(env);
      env.connect(dest);

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + duration + 0.1);
      subOsc.stop(now + duration + 0.1);

      activeNodesRef.current.push(osc, subOsc, filter, env, subGain);
    });
  };

  const playSoftChime = (ctx: AudioContext, dest: AudioNode) => {
    if (Math.random() < 0.25) return; // gentle spacious silence between notes
    const now = ctx.currentTime;
    const freq = CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)];
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.038, now + 0.28);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

    osc.connect(env);
    env.connect(dest);
    osc.start(now);
    osc.stop(now + 5.0);
    activeNodesRef.current.push(osc, env);
  };

  const startPad = async () => {
    if (startedRef.current && ctxRef.current?.state === 'running') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.setValueAtTime(980, ctx.currentTime);
      warmth.Q.setValueAtTime(0.5, ctx.currentTime);

      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(warmth);
      warmth.connect(ctx.destination);

      ctxRef.current = ctx;
      masterGainRef.current = master;
    }

    const ctx = ctxRef.current;
    const master = masterGainRef.current!;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Autoplay blocked until first user interaction
        return;
      }
    }

    // Some browsers keep state 'suspended' silently without throwing
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(volumeRef.current, now + 2.0);

    if (!startedRef.current) {
      startedRef.current = true;
      chordIdxRef.current = 0;
      playChord(ctx, master, CHORD_VOICINGS[0]);

      clearTimers();
      chordTimerRef.current = window.setInterval(() => {
        chordIdxRef.current = (chordIdxRef.current + 1) % CHORD_VOICINGS.length;
        playChord(ctx, master, CHORD_VOICINGS[chordIdxRef.current]);
      }, 8200);

      chimeTimerRef.current = window.setInterval(() => {
        playSoftChime(ctx, master);
      }, 4600);
    }

    setPlaying(true);
  };

  const togglePlay = () => {
    if (playing) {
      userMutedRef.current = true;
      startedRef.current = false;
      stopPad();
    } else {
      userMutedRef.current = false;
      void startPad();
    }
  };

  // Autoplay immediately on load when allowed, and seamlessly on first gesture otherwise
  useEffect(() => {
    void startPad();

    const unlock = () => {
      if (userMutedRef.current || startedRef.current) return;
      void startPad();
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update master gain live when dragging the cozy volume slider
  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !playing) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(volume, now, 0.08);
  }, [volume, playing]);

  // Clean unmount
  useEffect(() => {
    return () => {
      clearTimers();
      try {
        void ctxRef.current?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6 xl:bottom-12">
      <AnimatePresence>
        {showSlider && (
          <motion.div
            key="audio-panel"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel hud-frame flex items-center gap-3 px-4 py-2.5"
          >
            <span className="font-mono text-[9px] tracking-[0.22em] text-slate-400 uppercase">
              Vol
            </span>
            <input
              type="range"
              min="0"
              max="0.5"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Ambient music volume"
              className="h-[2px] w-24 cursor-pointer appearance-none bg-white/25 accent-[#e8c499]"
            />
            <span className="w-8 text-right font-mono text-[9px] tabular-nums text-[#e8c499]">
              {Math.round((volume / 0.5) * 100)}%
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowSlider((prev) => !prev)}
          aria-expanded={showSlider}
          aria-label="Toggle ambient music volume slider"
          className="glass-pill flex h-9 w-9 items-center justify-center text-slate-300 transition-colors hover:border-[#e8c499] hover:text-[#e8c499]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-pressed={playing}
          aria-label={playing ? 'Mute ambient space music' : 'Play cozy ambient space music'}
          className={`glass-pill inline-flex h-9 items-center gap-2 px-3.5 font-mono text-[10px] tracking-[0.22em] uppercase transition-colors ${
            playing
              ? 'border-[#e8c499]/70 text-[#e8c499]'
              : 'text-[#f5f2eb] hover:border-[#e8c499] hover:text-[#e8c499]'
          }`}
        >
          {playing ? (
            <>
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span className="h-2 w-[2px] animate-pulse bg-[#e8c499]" />
                <span className="h-3 w-[2px] animate-pulse bg-[#e8c499] [animation-delay:180ms]" />
                <span className="h-1.5 w-[2px] animate-pulse bg-[#e8c499] [animation-delay:360ms]" />
              </span>
              <span className="hidden sm:inline">Sound On</span>
              <Volume2 className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span className="hidden sm:inline">Sound Off</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
