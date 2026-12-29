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
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

interface Palette {
  /** Realistic astronomical surface color ramp */
  deep: [number, number, number];
  mid: [number, number, number];
  high: [number, number, number];
  peak: [number, number, number];
  banded: boolean;
  oceanSpec: boolean;
  cloudOpacity: number;
  ringTint: [number, number, number];
  ringDust: [number, number, number];
  seed: number;
}

const PALETTES: Record<'krishi' | 'phish' | 'farm', Palette> = {
  // Deep ocean exoplanet with realistic olive/ochre continents & wispy polar ice clouds
  krishi: {
    deep: [7, 17, 30],
    mid: [18, 48, 70],
    high: [66, 94, 78],
    peak: [152, 138, 114],
    banded: false,
    oceanSpec: true,
    cloudOpacity: 0.9,
    ringTint: [204, 214, 226],
    ringDust: [130, 148, 168],
    seed: 14.2,
  },
  // Saturn/Neptune-inspired moody banded gas giant in slate, umber & champagne dust
  phish: {
    deep: [22, 20, 32],
    mid: [62, 54, 72],
    high: [128, 108, 96],
    peak: [206, 184, 158],
    banded: true,
    oceanSpec: false,
    cloudOpacity: 0.42,
    ringTint: [218, 202, 178],
    ringDust: [120, 110, 104],
    seed: 31.7,
  },
  // Stark twilight rocky world — basalt maria, bronze highlands & crisp silver dust rings
  farm: {
    deep: [18, 20, 26],
    mid: [54, 58, 66],
    high: [118, 102, 86],
    peak: [186, 168, 144],
    banded: false,
    oceanSpec: false,
    cloudOpacity: 0.25,
    ringTint: [198, 204, 212],
    ringDust: [116, 108, 98],
    seed: 49.4,
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface PlanetTextureBundle {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  ringMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createPlanetTextures(
  kind: 'krishi' | 'phish' | 'farm',
  size = 1024
): PlanetTextureBundle {
  const p = PALETTES[kind];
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
    const lat = Math.sin(v * Math.PI);

    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const nx = Math.cos(angle) * 2.1 + 3.0;
      const nz = Math.sin(angle) * 2.1 + 3.0;
      const ny = v * 4.5 + 1.0;

      // Domain warp for organic geological/atmospheric swirls
      const warpX = fbm(nx + 1.2, ny + nz * 0.4, p.seed + 3.1, 3) * 0.85;
      const warpY = fbm(nz - 2.3, ny + nx * 0.4, p.seed + 9.4, 3) * 0.7;

      let h: number;
      if (p.banded) {
        const band =
          Math.sin((v + warpY * 0.08) * Math.PI * 16) * 0.3 +
          Math.sin((v + warpX * 0.04) * Math.PI * 30) * 0.12;
        const turb = fbm(nx + warpX, ny * 1.4 + warpY, p.seed, 5);
        h = Math.min(1, Math.max(0, 0.52 + band * 0.55 + (turb - 0.5) * 0.55));
      } else {
        const base = fbm(nx + warpX, ny + warpY, p.seed, 5);
        const detail = fbm(nx * 2.8 + 4.1, ny * 2.8 - nz, p.seed + 11, 4);
        h = Math.min(1, Math.max(0, base * 0.68 + detail * 0.32));
      }

      let r: number;
      let g: number;
      let b: number;
      let rough = 215;

      if (h < 0.46) {
        const t = h / 0.46;
        r = lerp(p.deep[0], p.mid[0], t);
        g = lerp(p.deep[1], p.mid[1], t);
        b = lerp(p.deep[2], p.mid[2], t);
        rough = p.oceanSpec ? 72 : 220;
      } else if (h < 0.72) {
        const t = (h - 0.46) / 0.26;
        r = lerp(p.mid[0], p.high[0], t);
        g = lerp(p.mid[1], p.high[1], t);
        b = lerp(p.mid[2], p.high[2], t);
        rough = p.oceanSpec ? 205 : 210;
      } else {
        const t = (h - 0.72) / 0.28;
        r = lerp(p.high[0], p.peak[0], t);
        g = lerp(p.high[1], p.peak[1], t);
        b = lerp(p.high[2], p.peak[2], t);
        rough = 228;
      }

      // Subtle polar ice caps
      const polarMask = Math.pow(1 - lat, 5.5);
      if (polarMask > 0.05) {
        const ice = Math.min(0.82, polarMask * 0.92);
        r = lerp(r, 224, ice);
        g = lerp(g, 228, ice);
        b = lerp(b, 232, ice);
        rough = lerp(rough, 145, ice);
      }

      // Fine high-frequency micro-grit
      const grain = (hash2D(x, y, p.seed) - 0.5) * 6;
      const idx = (y * width + x) * 4;
      cImg.data[idx] = Math.min(255, Math.max(0, Math.round(r + grain)));
      cImg.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g + grain)));
      cImg.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b + grain)));
      cImg.data[idx + 3] = 255;

      const bumpVal = Math.round(Math.min(255, Math.max(0, (h > 0.46 || !p.oceanSpec ? h : 0.44) * 255)));
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      const rVal = Math.round(rough);
      rImg.data[idx] = rVal;
      rImg.data[idx + 1] = rVal;
      rImg.data[idx + 2] = rVal;
      rImg.data[idx + 3] = 255;

      // Realistic wispy atmospheric cloud bands
      const clNoise = fbm(nx * 1.6 + warpX * 1.1, ny * 1.8 - nz * 0.4, p.seed + 29, 5);
      const clAlpha = Math.max(0, (clNoise - 0.52) * 2.35) * p.cloudOpacity;
      clImg.data[idx] = 236;
      clImg.data[idx + 1] = 238;
      clImg.data[idx + 2] = 242;
      clImg.data[idx + 3] = Math.round(Math.min(1, clAlpha) * 185);
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  clCtx.putImageData(clImg, 0, 0);

  // Photorealistic dusty ice ring texture (Cassini style)
  const ringCanvas = document.createElement('canvas');
  ringCanvas.width = 1024;
  ringCanvas.height = 32;
  const rgCtx = ringCanvas.getContext('2d')!;
  const rgImg = rgCtx.createImageData(1024, 32);

  for (let x = 0; x < 1024; x += 1) {
    const u = x / 1024;
    // Soft inner fade & outer edge fade
    const env = Math.pow(Math.sin(Math.min(1, u * 1.05) * Math.PI), 0.7);
    const fineBand =
      0.55 +
      0.22 * Math.sin(u * 140 + p.seed) +
      0.16 * Math.sin(u * 380 + p.seed * 2) +
      0.1 * Math.sin(u * 68);

    // Distinct Cassini & Encke gaps
    const cassiniGap = u > 0.56 && u < 0.615 ? 0.08 : 1;
    const enckeGap = u > 0.81 && u < 0.825 ? 0.18 : 1;
    const innerThin = u < 0.16 ? 0.25 : 1;

    const alpha = Math.max(0, Math.min(1, env * fineBand * cassiniGap * enckeGap * innerThin * 0.78));
    const mix = Math.sin(u * 24 + p.seed) * 0.5 + 0.5;
    const cr = Math.round(lerp(p.ringDust[0], p.ringTint[0], mix));
    const cg = Math.round(lerp(p.ringDust[1], p.ringTint[1], mix));
    const cb = Math.round(lerp(p.ringDust[2], p.ringTint[2], mix));

    for (let y = 0; y < 32; y += 1) {
      const idx = (y * 1024 + x) * 4;
      rgImg.data[idx] = cr;
      rgImg.data[idx + 1] = cg;
      rgImg.data[idx + 2] = cb;
      rgImg.data[idx + 3] = Math.round(alpha * 255);
    }
  }
  rgCtx.putImageData(rgImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.wrapS = THREE.RepeatWrapping;

  const ringMap = new THREE.CanvasTexture(ringCanvas);
  ringMap.colorSpace = THREE.SRGBColorSpace;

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
      ringMap.dispose();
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
