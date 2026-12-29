/**
 * Central placeholder configuration for external media & links.
 * Swap `type` to 'lottie' or 'spline' and add your hosted URL to replace
 * the built-in animated SVG astronaut or rocket without touching components.
 */

export type MediaSlotType = 'svg' | 'lottie' | 'spline';

export interface MediaAssetConfig {
  type: MediaSlotType;
  /** Public HTTPS URL to a Lottie JSON/dotLottie file or Spline scene (.splinecode / viewer URL) */
  url: string;
  label: string;
}

export const ROCKET_ASSET: MediaAssetConfig = {
  type: 'svg',
  url: '', // PLACEHOLDER: paste your Spline scene URL or Lottie JSON URL here
  label: 'Rocket launch animation placeholder (built-in SVG active)',
};

export const ASTRONAUT_ASSET: MediaAssetConfig = {
  type: 'svg',
  url: '', // PLACEHOLDER: paste your Spline scene URL or Lottie JSON URL here
  label: 'Floating astronaut placeholder (built-in SVG active)',
};

export const RESUME_URL = '/resume.pdf';

export const PROJECT_MEDIA_PLACEHOLDERS: Record<
  string,
  {
    screenshotUrl: string | null;
    liveUrl: string | null;
    repoUrl: string | null;
  }
> = {
  krishisanjivani: {
    screenshotUrl: null, // PLACEHOLDER: add screenshot path under /public/projects/
    liveUrl: null, // PLACEHOLDER: add deployed demo URL
    repoUrl: null, // PLACEHOLDER: add GitHub repository URL
  },
  phishguard: {
    screenshotUrl: null,
    liveUrl: null,
    repoUrl: null,
  },
  farmrent: {
    screenshotUrl: null,
    liveUrl: null,
    repoUrl: null,
  },
};
