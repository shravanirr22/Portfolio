# Shravani Rajendra Rathod — Space-Themed Portfolio

**Live Site:** https://shravanirathoddev.vercel.app/

A cinematic, single-page fresher portfolio built with **React**, **Vite**, **Tailwind CSS**, **React Three Fiber**, **GSAP ScrollTrigger**, **Framer Motion**, and **Lenis** smooth scroll.

## Features
- Rocket-launch intro with keyboard-accessible **Skip Intro** button (`Esc` skips; auto-bypassed on `prefers-reduced-motion`).
- Lazy-loaded 3D space scene with layered parallax starfield, violet/pink/cyan nebulae, comet trails, and procedural rotating planets with glowing Fresnel atmospheres and rings.
- Scroll-driven **Catmull-Rom spline camera** synced with Lenis + GSAP ScrollTrigger flying smoothly past all 3 project planets (**KrishiSanjivani**, **PhishGuard**, **FarmRent**) into the deep-nebula observatory horizon.
- Click-to-zoom morphing project detail cards with 3D tilt, keyboard focus return, and `Esc` to close.
- Interactive **Skills Constellation** (14 skills across 4 filterable clusters) with touch-friendly mobile grid.
- **Mission Log** orbital timeline, **Training & Certifications** cards, and **Contact ("Send a signal")** with one-click email copy.
- Ready to deploy on **Vercel** (`vercel.json` included).

## Before Deploying — Replace Placeholders
1. **Resume PDF:** Replace `public/resume.pdf` with your actual resume PDF (keep the same filename so `/resume.pdf` works immediately).
2. **Project links & screenshots:** Edit `src/config/assets.ts` (`PROJECT_MEDIA_PLACEHOLDERS`) to add live demo URLs, GitHub repo URLs, and screenshot images placed inside `public/projects/`.
3. **Optional Spline / Lottie assets:** In `src/config/assets.ts`, set `ROCKET_ASSET` or `ASTRONAUT_ASSET` `type` to `'spline'` or `'lottie'` and paste your hosted URL to swap out the built-in animated SVG defaults.
4. **Optional project tech stacks & certificates:** Add exact tools/frameworks for `KrishiSanjivani` / `PhishGuard` and optional certificate URLs in `src/data/portfolio.ts`.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment
```bash
npm run build
npm run preview
```
Push this repository to GitHub and import it in **Vercel** — it will auto-detect **Vite**, run `npm run build`, and serve `dist/` with SPA rewrites from `vercel.json`.

## Credits
Planetary equirectangular textures (`earth_day`, `earth_night`, `earth_clouds`, `moon`, `saturn`, `saturn_ring`, `mars`, `milky_way`) courtesy of [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, based on NASA imagery); Earth specular/normal maps from the [three.js](https://github.com/mrdoob/three.js) examples repository.
