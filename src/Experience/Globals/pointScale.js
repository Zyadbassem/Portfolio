import * as THREE from "three";

/**
 * Shared uniform for every THREE.Points shader: converts a size in world units
 * into device pixels at distance 1. Updated on resize / dpr change.
 *   gl_PointSize = worldSize * uScale / -viewZ
 */
export const pointScale = { value: 800 };

export function updatePointScale(heightCssPx, dpr, fovDeg) {
  pointScale.value =
    (heightCssPx * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2));
}
