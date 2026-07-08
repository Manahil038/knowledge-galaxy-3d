/**
 * deviceTier.ts
 * One-time GPU/device capability detection with no WebGL overhead.
 * Returns 'high' | 'medium' | 'low' — used throughout the app to
 * scale particle counts, FBM octaves, and render features without
 * changing visual quality on capable hardware.
 */

export type DeviceTier = 'high' | 'medium' | 'low';

function detectTier(): DeviceTier {
  // Heuristic 1: CPU logical cores (proxy for system capability)
  const cores = navigator.hardwareConcurrency ?? 2;

  // Heuristic 2: RAM (Chrome/Edge only, undefined elsewhere → assume 4 GB)
  const ram = (navigator as any).deviceMemory ?? 4;

  // Heuristic 3: WebGL max texture units / precision — fast, synchronous
  let glScore = 2; // assume medium
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) as number;
      const maxVU  = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) as number;
      // High-end: many texture units + large uniform space
      if (maxTex >= 16 && maxVU >= 256) glScore = 3;
      else if (maxTex >= 8  && maxVU >= 128) glScore = 2;
      else glScore = 1;
    }
  } catch {}

  const score = (cores >= 8 ? 3 : cores >= 4 ? 2 : 1)
              + (ram   >= 8 ? 3 : ram   >= 4 ? 2 : 1)
              + glScore;

  // score 7–9 → high, 4–6 → medium, 3 → low
  if (score >= 7) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

// Evaluate once and freeze — never re-run during the session
export const DEVICE_TIER: DeviceTier = detectTier();

/** Multipliers keyed by tier */
export const TIER_MULTIPLIER = {
  high:   1.0,
  medium: 0.55,
  low:    0.30,
} as const;

/** FBM octave count keyed by tier */
export const FBM_OCTAVES = {
  high:   4,
  medium: 3,
  low:    2,
} as const;

/** Pixel ratio cap keyed by tier (avoids wasting fillrate on HiDPI) */
export const PIXEL_RATIO_CAP = {
  high:   2.0,
  medium: 1.5,
  low:    1.0,
} as const;
