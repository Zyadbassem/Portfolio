import * as THREE from "three";
import { useLayoutEffect, useRef } from "react";
import { gradientMap } from "./toon";
import { INK } from "./palette";

const hullCache = new Map();
const hullMaterial = (color) => {
  if (!hullCache.has(color)) {
    hullCache.set(color, new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }));
  }
  return hullCache.get(color);
};

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

/**
 * Hundreds of toon-shaded, ink-outlined shapes in TWO draw calls.
 * items: [{ p:[x,y,z], s:[x,y,z], r?:[x,y,z], c?:color }]
 * `outline` is in world units (the hull is each shape grown by that much).
 */
export default function Instances({
  geometry,
  items,
  outline = 0.025,
  outlineColor = INK,
  color = "#ffffff",
  innerRef,
}) {
  const main = useRef();
  const hull = useRef();

  useLayoutEffect(() => {
    const mesh = main.current;
    items.forEach((it, i) => {
      _e.set(...(it.r ?? [0, 0, 0]));
      _q.setFromEuler(_e);
      _p.set(...it.p);
      _s.set(...it.s);
      _m.compose(_p, _q, _s);
      mesh.setMatrixAt(i, _m);
      if (it.c) mesh.setColorAt(i, _c.set(it.c));
      if (hull.current) {
        _s.addScalar(outline * 2);
        _m.compose(_p, _q, _s);
        hull.current.setMatrixAt(i, _m);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (hull.current) hull.current.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    if (innerRef) innerRef.current = mesh;
  }, [items, outline, innerRef]);

  return (
    <>
      <instancedMesh key={items.length} ref={main} args={[geometry, undefined, items.length]}>
        <meshToonMaterial gradientMap={gradientMap} color={color} />
      </instancedMesh>
      {outline > 0 && (
        <instancedMesh
          key={"h" + items.length}
          ref={hull}
          args={[geometry, hullMaterial(outlineColor), items.length]}
        />
      )}
    </>
  );
}
