import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outline } from "./toon";

/** Cartoon flame: two nested cones, flickering on the CPU with ONE scale write. */
export default function RocketFlame({ position, thrustRef, phase = 0, small = false }) {
  const group = useRef();
  useFrame(({ clock }) => {
    const t = thrustRef.current;
    const g = group.current;
    g.visible = t > 0.02;
    if (!g.visible) return;
    const flick = 1 + Math.sin(clock.elapsedTime * 38 + phase) * 0.14 + Math.sin(clock.elapsedTime * 23 + phase * 2) * 0.08;
    const w = (small ? 0.65 : 1) * (0.8 + t * 0.2);
    g.scale.set(w, t * flick * (small ? 0.8 : 1), w);
  });
  return (
    <group ref={group} position={position}>
      <mesh position={[0, -0.18, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.052, 0.36, 10]} />
        <meshBasicMaterial color="#ff8a1f" />
        <Outline />
      </mesh>
      <mesh position={[0, -0.11, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.028, 0.22, 10]} />
        <meshBasicMaterial color="#ffe566" />
      </mesh>
    </group>
  );
}
