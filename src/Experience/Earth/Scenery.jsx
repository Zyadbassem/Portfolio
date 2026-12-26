import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { INK } from "../Globals/palette";

function sunRays(inner, outer, n) {
  const shape = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? outer : inner;
    i ? shape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ShapeGeometry(shape);
}

function Hill({ x, y, z, w, h, color }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0, -0.01]} scale={[w + 0.35, h + 0.35, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh scale={[w, h, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

/** Flat, layered, storybook backdrop for the launch pad. */
export default function Scenery() {
  const root = useRef();
  const rays = useRef();
  const lastFade = useRef(-1);
  const rayGeo = useMemo(() => sunRays(6.6, 8.6, 14), []);

  useFrame(({ camera }, dt) => {
    rays.current.rotation.z += dt * 0.08;
    // sunset: as you climb, the sun and hills sink out of view (no alpha fade = no muddy colours)
    const sink = THREE.MathUtils.smoothstep(camera.position.y, 4, 34);
    if (Math.abs(sink - lastFade.current) < 0.001) return;
    lastFade.current = sink;
    root.current.position.y = -sink * 34;
    root.current.visible = sink < 0.995;
  });

  return (
    <group ref={root}>
      {/* sun */}
      <group position={[-11, 9, -52]}>
        <mesh ref={rays} geometry={rayGeo} position={[0, 0, -0.1]}>
          <meshBasicMaterial color="#ffb347" />
        </mesh>
        <mesh position={[0, 0, -0.05]} scale={6.5 + 0.28}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color={INK} />
        </mesh>
        <mesh scale={6.5}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#ffe066" />
        </mesh>
        <mesh position={[-1.6, 1.8, 0.02]} scale={2.4}>
          <circleGeometry args={[1, 32]} />
          <meshBasicMaterial color="#fff3b0" />
        </mesh>
      </group>

      {/* hills, far -> near */}
      <Hill x={14} y={-4} z={-40} w={26} h={12} color="#9d6fe0" />
      <Hill x={-16} y={-5} z={-32} w={24} h={11} color="#6b5bd6" />
      <Hill x={4} y={-6.4} z={-22} w={26} h={9.5} color="#4fc08d" />
      <Hill x={-12} y={-6.2} z={-17} w={16} h={7.2} color="#6fdc7a" />
    </group>
  );
}
