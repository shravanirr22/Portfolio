import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  SKILL_EDGES,
  SKILL_GROUPS,
  SKILLS,
  SkillNode,
} from '../data/portfolio';

interface SkillsConstellationProps {
  reducedMotion: boolean;
}

const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

const GROUP_COLOR_MAP: Record<SkillNode['group'], { color: string; glow: string }> =
  SKILL_GROUPS.reduce(
    (acc, g) => {
      acc[g.name] = { color: g.color, glow: g.glow };
      return acc;
    },
    {} as Record<SkillNode['group'], { color: string; glow: string }>
  );

export function SkillsConstellation({
  reducedMotion,
}: SkillsConstellationProps) {
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<SkillNode['group'] | null>(null);

  const skillById = useMemo(() => {
    const map = new Map<string, SkillNode>();
    SKILLS.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  const activeSkill = activeSkillId ? skillById.get(activeSkillId) ?? null : null;

  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeSkillId) return set;
    set.add(activeSkillId);
    SKILL_EDGES.forEach((edge) => {
      if (edge.from === activeSkillId) set.add(edge.to);
      if (edge.to === activeSkillId) set.add(edge.from);
    });
    return set;
  }, [activeSkillId]);

  const isHighlightedNode = (node: SkillNode) => {
    if (activeSkillId) return connectedIds.has(node.id);
    if (activeGroup) return node.group === activeGroup;
    return true;
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="nebula-seam-mask relative flex min-h-screen items-center px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Heading + astronomical filter bar */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: EASE_CINEMA }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-[#e8c499] uppercase">
              <span className="h-px w-8 bg-[#e8c499]/70" aria-hidden="true" />
              Chapter 05 // Astronomical Atlas
            </div>
            <h2
              id="skills-heading"
              className="mt-4 font-display text-4xl font-light tracking-[-0.02em] text-[#f5f2eb] sm:text-5xl"
            >
              Skills <span className="font-serif italic text-[#e8c499]">Constellation</span>
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter skill constellations"
          >
            <button
              type="button"
              onClick={() => setActiveGroup(null)}
              aria-pressed={activeGroup === null}
              className={`border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.22em] uppercase transition-colors ${
                activeGroup === null
                  ? 'border-[#e8c499] bg-[#e8c499] text-[#020308]'
                  : 'border-white/15 bg-black/30 text-slate-300 hover:border-white/40'
              }`}
            >
              All ({SKILLS.length})
            </button>
            {SKILL_GROUPS.map((g) => {
              const selected = activeGroup === g.name;
              return (
                <button
                  key={g.name}
                  type="button"
                  onClick={() => setActiveGroup(selected ? null : g.name)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.22em] uppercase transition-colors ${
                    selected
                      ? 'bg-white/10 text-[#f5f2eb]'
                      : 'border-white/15 bg-black/30 text-slate-300 hover:border-white/40'
                  }`}
                  style={selected ? { borderColor: g.color } : undefined}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: g.color }}
                    aria-hidden="true"
                  />
                  {g.name}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Star Atlas Panel */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: EASE_CINEMA }}
          className="glass-panel hud-frame relative mt-8 overflow-hidden p-5 sm:p-8"
        >
          {/* Desktop / tablet precision star chart */}
          <div className="relative hidden sm:block">
            <svg
              viewBox="0 0 1000 540"
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label="Astronomical star atlas connecting 14 technical skills"
            >
              <defs>
                <filter id="atlasStarGlow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="3.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Subtle celestial declination rings & meridians */}
              <g opacity="0.14" stroke="#e8c499" strokeWidth="0.6" fill="none">
                <circle cx="500" cy="270" r="145" />
                <circle cx="500" cy="270" r="260" strokeDasharray="3 8" />
                <circle cx="500" cy="270" r="395" />
                <line x1="20" y1="270" x2="980" y2="270" strokeDasharray="2 9" />
                <line x1="500" y1="16" x2="500" y2="524" strokeDasharray="2 9" />
              </g>

              {/* Fine background catalog dust stars */}
              {Array.from({ length: 42 }).map((_, idx) => {
                const cx = ((idx * 179 + 67) % 940) + 30;
                const cy = ((idx * 127 + 43) % 480) + 30;
                const r = idx % 5 === 0 ? 1.25 : 0.75;
                return (
                  <circle
                    key={`cat-${idx}`}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="#f5f2eb"
                    opacity={0.16 + (idx % 4) * 0.06}
                  />
                );
              })}

              {/* Constellation filaments */}
              {SKILL_EDGES.map((edge) => {
                const a = skillById.get(edge.from);
                const b = skillById.get(edge.to);
                if (!a || !b) return null;

                const x1 = a.x * 10;
                const y1 = a.y * 5.4;
                const x2 = b.x * 10;
                const y2 = b.y * 5.4;

                const edgeActive =
                  activeSkillId !== null
                    ? edge.from === activeSkillId || edge.to === activeSkillId
                    : activeGroup !== null
                      ? a.group === activeGroup && b.group === activeGroup
                      : false;

                const dimmed =
                  (activeSkillId !== null && !edgeActive) ||
                  (activeSkillId === null && activeGroup !== null && !edgeActive);

                const strokeColor = edgeActive
                  ? GROUP_COLOR_MAP[activeSkill?.group ?? a.group].color
                  : '#cbd5e1';

                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={strokeColor}
                    strokeWidth={edgeActive ? 1.4 : 0.7}
                    strokeOpacity={edgeActive ? 0.85 : dimmed ? 0.05 : 0.18}
                    style={{ transition: 'stroke-opacity 240ms ease, stroke-width 240ms ease' }}
                  />
                );
              })}

              {/* Precision star nodes */}
              {SKILLS.map((node) => {
                const cx = node.x * 10;
                const cy = node.y * 5.4;
                const theme = GROUP_COLOR_MAP[node.group];
                const highlighted = isHighlightedNode(node);
                const isSelected = activeSkillId === node.id;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${cx}, ${cy})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${node.name} — ${node.group}`}
                    onMouseEnter={() => setActiveSkillId(node.id)}
                    onMouseLeave={() => setActiveSkillId(null)}
                    onFocus={() => setActiveSkillId(node.id)}
                    onBlur={() => setActiveSkillId(null)}
                    onClick={() =>
                      setActiveSkillId((prev) => (prev === node.id ? null : node.id))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSkillId((prev) => (prev === node.id ? null : node.id));
                      }
                    }}
                    className="cursor-pointer outline-none"
                    style={{
                      opacity: highlighted ? 1 : 0.2,
                      transition: 'opacity 250ms ease',
                    }}
                  >
                    <circle r="34" fill="transparent" />

                    {/* Optical diffraction crosshair on selected star */}
                    {isSelected && (
                      <g stroke={theme.color} strokeWidth="0.9" opacity="0.85">
                        <line x1="-20" y1="0" x2="20" y2="0" />
                        <line x1="0" y1="-20" x2="0" y2="20" />
                        <circle r="13" fill="none" />
                      </g>
                    )}

                    {/* Subtle optical halo */}
                    <circle
                      r={isSelected ? 10 : 7}
                      fill={theme.color}
                      opacity={isSelected ? 0.22 : 0.1}
                    />

                    {/* Pinpoint luminous star */}
                    <circle
                      r={isSelected ? 4.8 : 3.4}
                      fill="#fffdf8"
                      filter="url(#atlasStarGlow)"
                    />

                    <text
                      y="24"
                      textAnchor="middle"
                      fill={isSelected ? '#f5f2eb' : '#cbd5e1'}
                      fontFamily='"JetBrains Mono", monospace'
                      fontSize={isSelected ? '13.5' : '11.5'}
                      letterSpacing="0.14em"
                      style={{
                        textShadow: '0 2px 10px rgba(2,3,8,0.95)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Mobile clean ledger */}
          <div className="relative grid gap-4 sm:hidden">
            {SKILL_GROUPS.filter(
              (g) => activeGroup === null || g.name === activeGroup
            ).map((group) => (
              <div
                key={group.name}
                className="border border-white/10 bg-black/40 p-4"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: group.color }}
                    aria-hidden="true"
                  />
                  <h3 className="font-mono text-[10px] tracking-[0.26em] text-slate-300 uppercase">
                    {group.name}
                  </h3>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SKILLS.filter((s) => s.group === group.name).map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() =>
                        setActiveSkillId((prev) =>
                          prev === skill.id ? null : skill.id
                        )
                      }
                      className="border border-white/15 px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-[#f5f2eb]"
                      style={
                        activeSkillId === skill.id
                          ? { borderColor: group.color, color: group.color }
                          : undefined
                      }
                    >
                      {skill.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Minimal readout bar */}
          <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.2em] uppercase">
            {activeSkill ? (
              <div className="flex flex-wrap items-center gap-3 text-slate-300">
                <span style={{ color: GROUP_COLOR_MAP[activeSkill.group].color }}>
                  {activeSkill.name}
                </span>
                <span className="text-slate-600">//</span>
                <span>{activeSkill.group}</span>
                <span className="text-slate-600">//</span>
                <span className="text-slate-400">
                  Linked:{' '}
                  {Array.from(connectedIds)
                    .filter((id) => id !== activeSkill.id)
                    .map((id) => skillById.get(id)?.name)
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            ) : (
              <span className="text-slate-500">
                14 catalogued objects · 4 clusters · select any star to trace vectors
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
