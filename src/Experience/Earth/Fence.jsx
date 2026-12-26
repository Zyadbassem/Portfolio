import * as THREE from "three";
import { useMemo } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import Instances from "../Globals/Instances";
import { CORAL, CREAM, INK } from "../Globals/palette";

const box = new THREE.BoxGeometry(1, 1, 1);
const cone = new THREE.ConeGeometry(0.5, 1, 6);

function WarningSign({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.003]}>
        <circleGeometry args={[0.125, 20]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.1, 20]} />
        <meshBasicMaterial color={CORAL} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[0.13, 0.03]} />
        <meshBasicMaterial color="#fff" />
      </mesh>
    </group>
  );
}

/**
 * Picket fence + barbed-wire spikes around the pad.
 * (was ~340 meshes + 80k points; now 3 instanced groups = 6 draw calls)
 */
export default function Fence() {
  const { posts, tops, rails, spikes } = useMemo(() => {
    const GAP = 0.68;
    const GROUND = -0.1;
    // each side: where it is, how long, which way it runs, how tall the pickets are
    const sides = [
      { x: 0, z: 1.5, len: 4.9, rot: 0, h: 0.34, from: -2.04, to: 2.05 }, // front: LOW so you can see the rocket
      { x: 0, z: -1.94, len: 4.9, rot: 0, h: 0.8, from: -2.04, to: 2.05 },
      { x: -2.4, z: -0.22, len: 3.55, rot: Math.PI / 2, h: 0.8, from: -1.6, to: 1.14 },
      { x: 2.4, z: -0.22, len: 3.55, rot: Math.PI / 2, h: 0.8, from: -1.6, to: 1.14 },
    ];
    const posts = [];
    const tops = [];
    const rails = [];
    const spikes = [];
    const corners = [[-2.4, 1.5], [2.4, 1.5], [-2.4, -1.94], [2.4, -1.94]];
    let n = 0;
    const addPost = (x, z, h) => {
      posts.push({ p: [x, GROUND + h / 2, z], s: [0.1, h, 0.1], c: n++ % 2 ? CREAM : "#ffe3f1" });
      tops.push({ p: [x, GROUND + h + 0.06, z], s: [0.12, 0.13, 0.12], c: "#ff8fc8" });
    };
    for (const side of sides) {
      const along = side.rot ? "z" : "x";
      for (let t = side.from; t <= side.to; t += GAP) {
        addPost(along === "x" ? t : side.x, along === "x" ? side.z : t, side.h);
      }
      const railYs = side.h < 0.5 ? [0.1] : [0.12, 0.46];
      for (const y of railYs) {
        rails.push({
          p: [side.x, y, side.z],
          s: side.rot ? [0.05, 0.07, side.len] : [side.len, 0.07, 0.05],
          c: "#9aa0d6",
        });
      }
      if (side.h > 0.5) {
        // barbed wire: tiny spikes along the upper rail
        for (let t = -side.len / 2 + 0.08; t < side.len / 2; t += 0.13) {
          spikes.push({
            p: side.rot ? [side.x, 0.53, side.z + t] : [side.x + t, 0.53, side.z],
            s: [0.05, 0.1, 0.05],
            r: [0, 0, (t * 17) % 3 > 1.5 ? 0 : Math.PI],
            c: "#5a5f8c",
          });
        }
      }
    }
    // corner posts (front corners are low)
    corners.forEach(([x, z]) => addPost(x, z, z > 0 ? 0.34 : 0.8));
    return { posts, tops, rails, spikes };
  }, []);

  return (
    <>
      <Instances geometry={box} items={posts} outline={0.018} />
      <Instances geometry={cone} items={tops} outline={0.016} />
      <Instances geometry={box} items={rails} outline={0.014} />
      <Instances geometry={cone} items={spikes} outline={0.01} outlineColor={INK} />
      {[-1.1, -0.4, 0.4, 1.1].map((x) => (
        <WarningSign key={x} position={[x * 1.7, 0.12, 1.57]} />
      ))}
      {/* side walls that keep the rocket in the pad until it lifts off */}
      <RigidBody type="fixed" position={[2.4, 0.25, 0]} colliders={false}>
        <CuboidCollider args={[0.1, 0.45, 1.5]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-2.4, 0.25, 0]} colliders={false}>
        <CuboidCollider args={[0.1, 0.45, 1.5]} />
      </RigidBody>
    </>
  );
}
