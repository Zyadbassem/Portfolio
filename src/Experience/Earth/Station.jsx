import * as THREE from "three";
import { useMemo } from "react";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import Instances from "../Globals/Instances";
import { Outline } from "../Globals/toon";
import { CORAL, CREAM } from "../Globals/palette";

const box = new THREE.BoxGeometry(1, 1, 1);
const LEVELS = 6;
const W = 0.15; // tower width
const H = 0.15; // level height

/** Launch gantry: chunky lattice tower with striped levels (was 120 meshes). */
export default function Station() {
  const items = useMemo(() => {
    const out = [];
    const cx = 0.3;
    const cz = 0.075;
    const y0 = -0.075;
    const t = 0.014;
    const h = W / 2;
    // 4 legs
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      out.push({ p: [cx + sx * h, y0 + (LEVELS * H) / 2, cz + sz * h], s: [0.026, LEVELS * H, 0.026], c: CREAM });
    }
    for (let l = 0; l < LEVELS; l++) {
      const y = y0 + l * H;
      const col = l % 2 ? CORAL : "#ffffff";
      // ring at top of level
      out.push({ p: [cx, y + H, cz - h], s: [W + 0.026, t, t], c: col });
      out.push({ p: [cx, y + H, cz + h], s: [W + 0.026, t, t], c: col });
      out.push({ p: [cx - h, y + H, cz], s: [t, t, W + 0.026], c: col });
      out.push({ p: [cx + h, y + H, cz], s: [t, t, W + 0.026], c: col });
      // X-braces on front/back faces
      const len = Math.hypot(W, H);
      const a = Math.atan2(H, W);
      for (const dz of [-h, h]) {
        out.push({ p: [cx, y + H / 2, cz + dz], s: [len, t, t], r: [0, 0, a], c: col });
        out.push({ p: [cx, y + H / 2, cz + dz], s: [len, t, t], r: [0, 0, -a], c: col });
      }
      for (const dx of [-h, h]) {
        out.push({ p: [cx + dx, y + H / 2, cz], s: [t, t, len], r: [-a, 0, 0], c: col });
        out.push({ p: [cx + dx, y + H / 2, cz], s: [t, t, len], r: [a, 0, 0], c: col });
      }
    }
    return out;
  }, []);

  return (
    <group>
      {/* solid tower + pad (the rocket can bump into / land on them) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.085, 0.45, 0.1]} position={[0.3, 0.375, 0.075]} />
        <CylinderCollider args={[0.04, 0.18]} position={[0, 0.03, 0.03]} />
      </RigidBody>
      <Instances geometry={box} items={items} outline={0.006} />
      {/* beacon on top */}
      <mesh position={[0.3, 0.86, 0.075]}>
        <sphereGeometry args={[0.03, 12, 10]} />
        <meshBasicMaterial color="#ff4d6d" />
        <Outline />
      </mesh>
      {/* launch pad */}
      <mesh position={[0, 0.03, 0.03]}>
        <cylinderGeometry args={[0.15, 0.2, 0.08, 24]} />
        <meshToonMaterial color="#d9d3ee" />
        <Outline />
      </mesh>
    </group>
  );
}
