import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

const N = 40;
const geo = new THREE.SphereGeometry(1, 8, 6);
const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _c = new THREE.Color();
const WARM = new THREE.Color("#ffe3a3");
const COOL = new THREE.Color("#e6dcff");

/** Smoke puffs in world space, recycled from a fixed pool (no allocations, 1 draw call). */
export default function Exhaust({ bodyRef, thrustRef }) {
  const mesh = useRef();
  const pool = useRef(
    Array.from({ length: N }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0 }))
  );
  const acc = useRef(0);
  const cursor = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const body = bodyRef.current;
    if (!body) return;
    const thrust = thrustRef.current;

    acc.current += dt * 30 * thrust;
    while (acc.current >= 1 && thrust > 0.3) {
      acc.current -= 1;
      const p = pool.current[cursor.current++ % N];
      const pos = body.translation();
      p.life = p.max = 0.9 + Math.random() * 0.5;
      p.x = pos.x + (Math.random() - 0.5) * 0.18;
      p.y = pos.y - 0.12;
      p.z = 0.12 + Math.random() * 0.1;
      p.vx = (Math.random() - 0.5) * 0.35;
      p.vy = -0.5 - Math.random() * 0.6;
    }

    for (let i = 0; i < N; i++) {
      const p = pool.current[i];
      p.life -= dt;
      if (p.life <= 0) {
        _s.setScalar(0);
        _m.compose(_p.set(0, -999, 0), _q, _s);
      } else {
        const k = 1 - p.life / p.max; // 0 -> 1
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const r = (0.05 + k * 0.1) * (1 - k * k * k); // reaches exactly 0 at end of life
        _m.compose(_p.set(p.x, p.y, p.z), _q, _s.setScalar(r));
        mesh.current.setColorAt(i, _c.copy(WARM).lerp(COOL, k));
      }
      mesh.current.setMatrixAt(i, _m);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geo, undefined, N]} frustumCulled={false}>
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  );
}
