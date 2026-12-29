interface SpaceFallbackProps {
  reducedMotion?: boolean;
}

export function SpaceFallback({ reducedMotion = false }: SpaceFallbackProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#020308]"
    >
      {/* Subtle deep astronomical dust washes — obsidian, steel navy, faint amber */}
      <div
        className="absolute -left-[15%] top-[-10%] h-[68vh] w-[62vw] rounded-full opacity-40 blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(30,46,82,0.5) 0%, rgba(15,23,42,0.18) 50%, transparent 74%)',
        }}
      />
      <div
        className="absolute -right-[12%] top-[24%] h-[56vh] w-[52vw] rounded-full opacity-28 blur-[145px]"
        style={{
          background:
            'radial-gradient(circle, rgba(168,142,110,0.28) 0%, rgba(30,41,59,0.14) 50%, transparent 76%)',
        }}
      />

      {/* Sharp optical starfield */}
      <div className="css-starfield absolute inset-0 opacity-75" />

      {/* Subtle rare meteor streaks */}
      {!reducedMotion && (
        <>
          <div
            className="shooting-star absolute right-[10%] top-[16%] h-[1px] w-44"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,252,245,0.9) 0%, rgba(203,213,225,0.35) 38%, transparent 100%)',
            }}
          />
          <div
            className="shooting-star-delay absolute right-[36%] top-[6%] h-[1px] w-36"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,244,224,0.85) 0%, rgba(148,163,184,0.3) 40%, transparent 100%)',
            }}
          />
        </>
      )}

      {/* Whisper-subtle 35mm cinema film grain */}
      <div className="film-grain absolute inset-0 opacity-[0.035] mix-blend-screen" />
    </div>
  );
}
