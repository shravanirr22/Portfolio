import * as THREE from 'three';

function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, seed: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    value += amp * smoothNoise(x * freq, y * freq, seed + i * 19.3);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Smooth elliptical continental blob mask (lon/lat in [0..1]) */
function blob(u: number, v: number, cu: number, cv: number, ru: number, rv: number, rot = 0): number {
  let du = u - cu;
  if (du > 0.5) du -= 1;
  if (du < -0.5) du += 1;
  const dv = v - cv;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const rx = (du * c - dv * s) / ru;
  const ry = (du * s + dv * c) / rv;
  const d2 = rx * rx + ry * ry;
  return Math.max(0, 1 - d2);
}

/** Simplified recognizable Earth continental elevation mask (u = lon 0..1, v = lat N..S) */
function earthContinentMask(u: number, v: number): number {
  const nAmerica = blob(u, v, 0.22, 0.28, 0.11, 0.13, -0.35) * 1.15;
  const sAmerica = blob(u, v, 0.31, 0.62, 0.055, 0.14, 0.22) * 1.1;
  const greenland = blob(u, v, 0.39, 0.14, 0.045, 0.05, 0.1) * 0.9;
  const europe = blob(u, v, 0.54, 0.26, 0.08, 0.07, 0.15) * 1.05;
  const africa = blob(u, v, 0.55, 0.52, 0.085, 0.16, -0.1) * 1.18;
  const arabia = blob(u, v, 0.63, 0.42, 0.042, 0.06, -0.3) * 0.95;
  const asia = blob(u, v, 0.74, 0.29, 0.18, 0.14, 0.08) * 1.22;
  const india = blob(u, v, 0.72, 0.44, 0.036, 0.075, 0.05) * 1.05;
  const australia = blob(u, v, 0.86, 0.68, 0.065, 0.055, -0.15) * 1.1;
  const antarctica = v > 0.86 ? Math.min(1, (v - 0.86) / 0.08) * 1.2 : 0;

  return Math.max(
    nAmerica,
    sAmerica,
    greenland,
    europe,
    africa,
    arabia,
    asia,
    india,
    australia,
    antarctica
  );
}

export interface PlanetTextureBundle {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  ringMap: THREE.CanvasTexture | null;
  dispose: () => void;
}

export function createPlanetTextures(
  kind: 'earth' | 'saturn' | 'mars',
  size = 1024
): PlanetTextureBundle {
  const width = size;
  const height = Math.floor(size / 2);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(width, height);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const clCtx = cloudCanvas.getContext('2d')!;
  const clImg = clCtx.createImageData(width, height);

  for (let y = 0; y < height; y += 1) {
    const v = y / height;
    const absLat = Math.abs(v - 0.5) * 2; // 0 equator, 1 poles

    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const nx = Math.cos(angle) * 2.2 + 3.0;
      const nz = Math.sin(angle) * 2.2 + 3.0;
      const ny = v * 4.5 + 1.0;

      const idx = (y * width + x) * 4;
      let r = 0;
      let g = 0;
      let b = 0;
      let rough = 220;
      let bump = 128;
      let clAlpha = 0;

      if (kind === 'earth') {
        const warpU = (fbm(nx * 1.4, ny * 1.4 + nz * 0.5, 11.2, 4) - 0.5) * 0.095;
        const warpV = (fbm(nz * 1.4, ny * 1.4 + nx * 0.5, 22.8, 4) - 0.5) * 0.075;
        const cont = earthContinentMask((u + warpU + 1) % 1, Math.min(1, Math.max(0, v + warpV)));
        const detail = fbm(nx * 3.1, ny * 3.1 + nz, 5.4, 5);
        const elevation = cont * 0.85 + detail * 0.42 - 0.34;

        if (elevation <= 0.04) {
          // Real NASA Blue Marble ocean ramp (deep navy abyss -> turquoise coastal shelves)
          const depth = Math.max(0, Math.min(1, (elevation + 0.34) / 0.38));
          r = lerp(5, 18, Math.pow(depth, 2));
          g = lerp(22, 68, Math.pow(depth, 1.5));
          b = lerp(58, 122, depth);
          rough = 64; // crisp solar ocean glint
          bump = 110;
        } else {
          // Realistic biome bands: forests, deserts around 20-35° lat, tundra, alpine peaks
          const desertNoise = fbm(nx * 2.0 + 4.0, ny * 2.0, 41.3, 3);
          const subtropicalBelt = Math.exp(-Math.pow((absLat - 0.34) / 0.14, 2));
          const aridity = Math.min(1, Math.max(0, subtropicalBelt * 1.15 + (desertNoise - 0.5) * 0.65));

          // Forest green -> savanna/desert tan
          r = lerp(34, 174, aridity);
          g = lerp(76, 148, aridity);
          b = lerp(42, 102, aridity);

          // High mountain rock & snow
          if (elevation > 0.44) {
            const mt = Math.min(1, (elevation - 0.44) / 0.25);
            r = lerp(r, 124, mt * 0.7);
            g = lerp(g, 118, mt * 0.7);
            b = lerp(b, 108, mt * 0.7);
          }
          if (elevation > 0.62) {
            const snow = Math.min(1, (elevation - 0.62) / 0.14);
            r = lerp(r, 232, snow);
            g = lerp(g, 236, snow);
            b = lerp(b, 240, snow);
          }

          // Arctic / Antarctic ice sheets
          if (absLat > 0.78 || v > 0.86) {
            const ice = Math.min(1, (Math.max(absLat - 0.78, (v - 0.86) * 1.2) + detail * 0.08) / 0.12);
            r = lerp(r, 230, ice);
            g = lerp(g, 236, ice);
            b = lerp(b, 242, ice);
            rough = lerp(218, 155, ice);
          } else {
            rough = 224;
          }
          bump = Math.min(255, Math.round(120 + elevation * 195));
        }

        // Swirling trade-wind & cyclone Earth cloud deck
        const swirlX = fbm(nx * 1.3 + 2.0, ny * 1.5, 81.1, 4) * 1.35;
        const swirlY = fbm(nz * 1.3 - 1.5, ny * 1.5, 92.4, 4) * 0.9;
        const cl = fbm(nx * 1.75 + swirlX, ny * 2.1 + swirlY, 64.5, 5);
        clAlpha = Math.max(0, (cl - 0.5) * 2.35) * 0.88;
      } else if (kind === 'saturn') {
        // Authentic NASA Cassini banded cream, pale gold, butterscotch, muted sienna & polar slate-grey
        const turb = (fbm(nx * 2.4, ny * 6.5 + nz * 0.6, 27.3, 4) - 0.5) * 0.025;
        const lv = Math.min(1, Math.max(0, v + turb));

        const bandVal =
          0.5 +
          0.22 * Math.sin(lv * Math.PI * 10 + 0.4) +
          0.14 * Math.sin(lv * Math.PI * 22 - 1.1) +
          0.09 * Math.sin(lv * Math.PI * 44 + 0.8) +
          0.06 * Math.cos(lv * Math.PI * 66);

        const t = Math.min(1, Math.max(0, bandVal));
        if (t < 0.35) {
          const k = t / 0.35;
          r = lerp(142, 188, k);
          g = lerp(118, 162, k);
          b = lerp(84, 118, k);
        } else if (t < 0.7) {
          const k = (t - 0.35) / 0.35;
          r = lerp(188, 224, k);
          g = lerp(162, 204, k);
          b = lerp(118, 158, k);
        } else {
          const k = (t - 0.7) / 0.3;
          r = lerp(224, 240, k);
          g = lerp(204, 226, k);
          b = lerp(158, 188, k);
        }

        // Authentic subtle muted olive-grey polar darkening on Saturn
        if (absLat > 0.72) {
          const polar = Math.min(1, (absLat - 0.72) / 0.28);
          r = lerp(r, 116, polar * 0.62);
          g = lerp(g, 118, polar * 0.56);
          b = lerp(b, 108, polar * 0.46);
        }

        // Soft equatorial cream brightening
        const eq = Math.exp(-Math.pow((v - 0.5) / 0.085, 2)) * 0.14;
        r = lerp(r, 246, eq);
        g = lerp(g, 236, eq);
        b = lerp(b, 208, eq);

        rough = 212;
        bump = Math.round(122 + (t - 0.5) * 20);
        clAlpha = Math.max(0, (fbm(nx * 2.0, ny * 8.0, 55.2, 3) - 0.62) * 0.5);
      } else {
        // MARS — authentic rusty iron-oxide deserts, dark basalt plains, subtle Valles Marineris & polar frost
        const big = fbm(nx * 1.45, ny * 1.45 + nz * 0.6, 17.8, 5);
        const fine = fbm(nx * 4.2, ny * 4.2 - nz, 33.4, 4);
        const crater = fbm(nx * 9.0, ny * 9.0, 77.1, 3);

        let h = big * 0.68 + fine * 0.32;

        // Subtle dark equatorial canyon scar (Valles Marineris nod)
        const canyon = blob(u, v, 0.48, 0.52, 0.14, 0.018, 0.08);
        h -= canyon * 0.22;

        if (h < 0.44) {
          // Dark basaltic plains (Syrtis Major style)
          const k = Math.max(0, h / 0.44);
          r = lerp(84, 152, k);
          g = lerp(44, 72, k);
          b = lerp(34, 48, k);
        } else if (h < 0.72) {
          // Classic rust terracotta & ochre regolith
          const k = (h - 0.44) / 0.28;
          r = lerp(152, 202, k);
          g = lerp(72, 108, k);
          b = lerp(48, 68, k);
        } else {
          // Bright dusty ochre highlands
          const k = Math.min(1, (h - 0.72) / 0.28);
          r = lerp(202, 218, k);
          g = lerp(108, 138, k);
          b = lerp(68, 96, k);
        }

        // Thin CO2 / water-ice polar caps
        if (absLat > 0.84) {
          const ice = Math.min(1, ((absLat - 0.84) + (fine - 0.5) * 0.08) / 0.11);
          r = lerp(r, 232, ice);
          g = lerp(g, 224, ice);
          b = lerp(b, 216, ice);
        }

        rough = 236;
        bump = Math.min(255, Math.max(0, Math.round(90 + h * 135 - Math.max(0, 0.45 - crater) * 85)));
        clAlpha = 0;
      }

      const grain = (hash2D(x, y, 7.7) - 0.5) * 4;
      cImg.data[idx] = Math.min(255, Math.max(0, Math.round(r + grain)));
      cImg.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g + grain)));
      cImg.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b + grain)));
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      const rVal = Math.round(rough);
      rImg.data[idx] = rVal;
      rImg.data[idx + 1] = rVal;
      rImg.data[idx + 2] = rVal;
      rImg.data[idx + 3] = 255;

      clImg.data[idx] = 244;
      clImg.data[idx + 1] = 245;
      clImg.data[idx + 2] = 248;
      clImg.data[idx + 3] = Math.round(Math.min(1, clAlpha) * 210);
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  clCtx.putImageData(clImg, 0, 0);

  let ringMap: THREE.CanvasTexture | null = null;
  if (kind === 'saturn') {
    // Authentic multi-ring Saturn texture (C ring -> bright B ring -> Cassini Division -> A ring -> Encke gap -> F ring)
    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 1024;
    ringCanvas.height = 32;
    const rgCtx = ringCanvas.getContext('2d')!;
    const rgImg = rgCtx.createImageData(1024, 32);

    for (let x = 0; x < 1024; x += 1) {
      const u = x / 1024;
      let alpha = 0;
      let cr = 212;
      let cg = 196;
      let cb = 166;

      if (u > 0.04 && u < 0.22) {
        // Inner translucent dusky C ring
        alpha = 0.22 + 0.08 * Math.sin(u * 240);
        cr = 158;
        cg = 148;
        cb = 132;
      } else if (u >= 0.22 && u < 0.56) {
        // Dense bright cream-gold B ring
        const ripple = 0.8 + 0.14 * Math.sin(u * 320) + 0.08 * Math.sin(u * 780);
        alpha = 0.9 * ripple;
        const warmth = Math.sin(u * 34) * 0.5 + 0.5;
        cr = Math.round(lerp(202, 236, warmth));
        cg = Math.round(lerp(184, 218, warmth));
        cb = Math.round(lerp(148, 184, warmth));
      } else if (u >= 0.56 && u < 0.625) {
        // Iconic dark Cassini Division
        alpha = 0.04;
      } else if (u >= 0.625 && u < 0.89) {
        // Pale icy A ring with Encke gap
        const encke = u > 0.82 && u < 0.836 ? 0.08 : 1;
        const ripple = 0.72 + 0.12 * Math.sin(u * 420);
        alpha = 0.66 * ripple * encke;
        cr = 208;
        cg = 198;
        cb = 180;
      } else if (u > 0.92 && u < 0.935) {
        // Thin outer F ring
        alpha = 0.4;
        cr = 218;
        cg = 208;
        cb = 190;
      }

      for (let y = 0; y < 32; y += 1) {
        const idx = (y * 1024 + x) * 4;
        rgImg.data[idx] = cr;
        rgImg.data[idx + 1] = cg;
        rgImg.data[idx + 2] = cb;
        rgImg.data[idx + 3] = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
      }
    }
    rgCtx.putImageData(rgImg, 0, 0);
    ringMap = new THREE.CanvasTexture(ringCanvas);
    ringMap.colorSpace = THREE.SRGBColorSpace;
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.wrapS = THREE.RepeatWrapping;

  return {
    colorMap,
    bumpMap,
    roughnessMap,
    cloudMap,
    ringMap,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      cloudMap.dispose();
      ringMap?.dispose();
    },
  };
}

/** Authentic cratered lunar grey texture for Earth's orbiting Moon */
export function createMoonTexture(size = 256): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const width = size;
  const height = Math.floor(size / 2);

  const cCanvas = document.createElement('canvas');
  cCanvas.width = width;
  cCanvas.height = height;
  const cCtx = cCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(width, height);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = width;
  bCanvas.height = height;
  const bCtx = bCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(width, height);

  for (let y = 0; y < height; y += 1) {
    const v = y / height;
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const a = u * Math.PI * 2;
      const nx = Math.cos(a) * 2.2 + 1.5;
      const nz = Math.sin(a) * 2.2 + 1.5;
      const ny = v * 4.4;

      const maria = fbm(nx, ny + nz * 0.5, 4.1, 4);
      const craters = fbm(nx * 5.2, ny * 5.2, 19.7, 3);
      const lum = Math.min(220, Math.max(58, Math.round(maria * 155 + craters * 62)));
      const idx = (y * width + x) * 4;
      cImg.data[idx] = lum;
      cImg.data[idx + 1] = Math.max(0, lum - 2);
      cImg.data[idx + 2] = Math.max(0, lum - 5);
      cImg.data[idx + 3] = 255;

      bImg.data[idx] = lum;
      bImg.data[idx + 1] = lum;
      bImg.data[idx + 2] = lum;
      bImg.data[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  return {
    colorMap,
    bumpMap,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
    },
  };
}

export function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.18, 'rgba(255, 255, 255, 0.52)');
  grad.addColorStop(0.48, 'rgba(255, 255, 255, 0.1)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** Razor-sharp optical pinpoint star texture for real astronomical look */
export function createPinpointStarTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.16, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.36, 'rgba(220, 232, 255, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}
