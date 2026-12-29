import { useEffect, useState } from 'react';

export interface DeviceTier {
  isMobile: boolean;
  isTouch: boolean;
  webglSupported: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, isTouch: false, webglSupported: true };
    }
    return {
      isMobile: window.innerWidth < 768,
      isTouch: window.matchMedia('(pointer: coarse)').matches,
      webglSupported: detectWebGL(),
    };
  });

  useEffect(() => {
    const handleResize = () => {
      setTier((prev) => ({
        ...prev,
        isMobile: window.innerWidth < 768,
        isTouch: window.matchMedia('(pointer: coarse)').matches,
      }));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return tier;
}
