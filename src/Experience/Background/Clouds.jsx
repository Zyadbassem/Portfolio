import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { gradientMap } from "../Globals/toon";
import { useActiveRef } from "../Globals/PhaseGate";
import { INK } from "../Globals/palette";

// [x, y, z, scale]
const CLUSTERS = [
  [-9, 5.2, -10, 0.8],
  [9, 6.4, -14, 1.0],
  [-1.5, 10.5, -9, 0.9],
  [11, 13.5, -15, 1.5],
  [-10, 17, -12, 1.3],
  [4, 22, -16, 1.2],
  [-12, 28, -14, 1.5],
  [10, 33, -12, 1.0],
  [-3, 40, -18, 1.6],
  [13, 46, -16, 1.2],
  [-12, 52, -13, 1.1],
];
const PUFFS = [
  [-1.05, -0.05, 0, 0.8],
  [0, 0.3, 0, 1.0],
  [1.05, 0, 0, 0.85],
  [0.55, -0.18, 0.4, 0.7],
  [-0.5, -0.15, 0.4, 0.7],
];
const COUNT = CLUSTERS.length * PUFFS.length;
const geometry = new THREE.SphereGeometry(1, 14, 10);
const hullMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _q = new THREE.Quaternion();

/** Chunky toon clouds: 2 draw calls total, gently bobbing. */
export default function Clouds() {
  const body = useRef();
  const hull = useRef();
  const active = useActiveRef();
  const colors = useMemo(() => ["#fff6e5", "#ffe3f1", "#e6dcff"], []);

  useLayoutEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      body.current.setColorAt(i, c.set(colors[((i / PUFFS.length) | 0) % colors.length]));
    }
    body.current.instanceColor.needsUpdate = true;
  }, [colors]);

  useFrame(({ clock }) => {
    if (!active.current) return;
    const t = clock.elapsedTime;
    let i = 0;
    CLUSTERS.forEach(([cx, cy, cz, k], ci) => {
      const bob = Math.sin(t * 0.5 + ci * 1.7) * 0.18;
      const drift = Math.sin(t * 0.12 + ci) * 0.5;
      PUFFS.forEach(([px, py, pz, r]) => {
        _p.set(cx + drift + px * k * 1.5, cy + bob + py * k * 1.5, cz + pz);
        const squash = 1 + Math.sin(t * 0.9 + ci + px) * 0.03;
        _s.set(r * k * 1.5, r * k * 1.1 * squash, r * k * 1.2);
        _m.compose(_p, _q, _s);
        body.current.setMatrixAt(i, _m);
        _s.addScalar(0.09);
        _m.compose(_p, _q, _s);
        hull.current.setMatrixAt(i, _m);
        i++;
      });
    });
    body.current.instanceMatrix.needsUpdate = true;
    hull.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={body} args={[geometry, undefined, COUNT]} frustumCulled={false}>
        <meshToonMaterial gradientMap={gradientMap} />
      </instancedMesh>
      <instancedMesh ref={hull} args={[geometry, hullMat, COUNT]} frustumCulled={false} />
    </>
  );
}
