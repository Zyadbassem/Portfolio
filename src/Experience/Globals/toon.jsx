import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import { INK } from "./palette";

/* ------------------------------------------------------------------ */
/*  Cel-shading ramp                                                   */
/* ------------------------------------------------------------------ */
function makeGradient(steps) {
  const data = new Uint8Array(steps.map((v) => Math.round(v * 255)));
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
/** 3 hard bands: shadow / mid / light */
export const gradientMap = makeGradient([0.55, 0.82, 1]);

export const toonMaterial = (params) =>
  new THREE.MeshToonMaterial({ gradientMap, ...params });

/* ------------------------------------------------------------------ */
/*  Ink outline (inverted hull, constant screen-space thickness)       */
/* ------------------------------------------------------------------ */
// Shared by every outline material – updated once on resize.
export const outlineUniforms = { uPx: { value: new THREE.Vector2(0.004, 0.004) } };

export function updateOutlineViewport(cssWidth, cssHeight, pixels = 2.2) {
  outlineUniforms.uPx.value.set((pixels * 2) / cssWidth, (pixels * 2) / cssHeight);
}

const outlineCache = new Map();
export function getOutlineMaterial(color = INK) {
  let mat = outlineCache.get(color);
  if (mat) return mat;
  mat = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uPx = outlineUniforms.uPx;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "uniform vec2 uPx;\nvoid main() {")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
         vec2 oDir = (projectionMatrix * vec4(normalize(normalMatrix * normal), 0.0)).xy;
         gl_Position.xy += normalize(oDir + vec2(1e-6)) * uPx * gl_Position.w;`
      );
  };
  mat.customProgramCacheKey = () => "toon-outline";
  outlineCache.set(color, mat);
  return mat;
}

/** Drop-in child for any <mesh>: <mesh><sphereGeometry/><meshToonMaterial/><Outline/></mesh> */
export function Outline({ color = INK }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const hull = ref.current;
    hull.geometry = hull.parent.geometry;
    hull.raycast = () => null;
  }, []);
  return <mesh ref={ref} material={getOutlineMaterial(color)} />;
}

/* ------------------------------------------------------------------ */
/*  Turn any loaded GLB into a toon-shaded, outlined model             */
/* ------------------------------------------------------------------ */
const toonCache = new WeakMap(); // source material -> toon material

function toToon(src) {
  let t = toonCache.get(src);
  if (t) return t;
  t = new THREE.MeshToonMaterial({
    gradientMap,
    color: src.color ? src.color.clone() : new THREE.Color(0xffffff),
    map: src.map ?? null,
    emissive: src.emissive ? src.emissive.clone() : new THREE.Color(0x000000),
    emissiveMap: src.emissiveMap ?? null,
    emissiveIntensity: src.emissiveIntensity ?? 1,
    side: src.side,
    transparent: src.transparent,
    opacity: src.opacity,
    alphaTest: src.alphaTest,
    vertexColors: src.vertexColors,
  });
  toonCache.set(src, t);
  return t;
}

export function toonify(root, { outline = true, outlineColor = INK } = {}) {
  if (root.userData.__toon) return root;
  root.userData.__toon = true;
  const hullMat = getOutlineMaterial(outlineColor);
  const meshes = [];
  root.traverse((o) => {
    if (o.isMesh) meshes.push(o);
  });
  for (const mesh of meshes) {
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(toToon)
      : toToon(mesh.material);
    if (!outline) continue;
    let hull;
    if (mesh.isSkinnedMesh) {
      hull = new THREE.SkinnedMesh(mesh.geometry, hullMat);
      hull.bind(mesh.skeleton, mesh.bindMatrix);
      hull.position.copy(mesh.position);
      hull.quaternion.copy(mesh.quaternion);
      hull.scale.copy(mesh.scale);
      hull.frustumCulled = false;
      mesh.parent.add(hull);
    } else {
      hull = new THREE.Mesh(mesh.geometry, hullMat);
      mesh.add(hull);
    }
    hull.raycast = () => null;
  }
  return root;
}

/** useGLTF + toonify (once, on the cached scene – clones inherit the result). */
export function useToonGLTF(url, opts) {
  const gltf = useGLTF(url);
  useMemo(() => toonify(gltf.scene, opts), [gltf.scene]); // eslint-disable-line react-hooks/exhaustive-deps
  return gltf;
}
