import * as THREE from "three";
import { useMemo } from "react";
import Instances from "../Globals/Instances";
import { CORAL, CREAM, INK, SKY, YELLOW } from "../Globals/palette";

const box = new THREE.BoxGeometry(1, 1, 1);

/** Cartoon mission-control hangar (replaces the photo-textured NASA model). */
export default function Building({ position = [1.5, -0.1, -1] }) {
  const items = useMemo(
    () => [
      // main hall + roof slab + control tower
      { p: [0, 0.37, 0], s: [1.6, 0.74, 1.6], c: CREAM },
      { p: [0, 0.78, 0], s: [1.72, 0.09, 1.72], c: CORAL },
      { p: [-0.35, 1.0, -0.1], s: [0.7, 0.36, 0.7], c: "#ffe3f1" },
      { p: [-0.35, 1.2, -0.1], s: [0.8, 0.07, 0.8], c: CORAL },
      // colour stripes
      { p: [0, 0.2, 0], s: [1.62, 0.07, 1.62], c: SKY },
      { p: [0, 0.56, 0], s: [1.62, 0.07, 1.62], c: SKY },
      // big hangar doors on the front
      { p: [0.35, 0.3, 0.805], s: [0.62, 0.52, 0.03], c: "#9fd8ff" },
      { p: [0.35, 0.3, 0.82], s: [0.025, 0.52, 0.03], c: INK },
      { p: [0.35, 0.44, 0.82], s: [0.62, 0.025, 0.03], c: INK },
      // tower windows
      { p: [-0.35, 1.02, 0.27], s: [0.5, 0.12, 0.03], c: "#9fd8ff" },
      // antenna
      { p: [-0.35, 1.45, -0.1], s: [0.035, 0.4, 0.035], c: "#9aa0d6" },
    ],
    []
  );

  return (
    <group position={position}>
      <Instances geometry={box} items={items} outline={0.018} />
      {/* round mission badge */}
      <group position={[-0.5, 0.36, 0.81]}>
        <mesh position={[0, 0, -0.003]}>
          <circleGeometry args={[0.215, 28]} />
          <meshBasicMaterial color={INK} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.18, 28]} />
          <meshBasicMaterial color="#3d6bff" />
        </mesh>
        <mesh position={[0, 0, 0.004]} rotation={[0, 0, 0.5]} scale={[1, 0.38, 1]}>
          <ringGeometry args={[0.13, 0.16, 28]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.008]}>
          <circleGeometry args={[0.06, 20]} />
          <meshBasicMaterial color={YELLOW} />
        </mesh>
      </group>
      {/* beacon */}
      <mesh position={[-0.35, 1.68, -0.1]}>
        <sphereGeometry args={[0.05, 12, 10]} />
        <meshBasicMaterial color="#ff4d6d" />
      </mesh>
    </group>
  );
}
