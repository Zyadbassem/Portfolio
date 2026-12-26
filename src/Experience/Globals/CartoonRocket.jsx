import * as THREE from "three";
import { useMemo } from "react";
import { Outline } from "./toon";
import { CORAL, CREAM, SKY, YELLOW } from "./palette";

const smooth = (pts, n = 18) =>
  new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(n);

/**
 * Hand-built storybook rocket (replaces the scanned, photo-textured GLB).
 * Same silhouette language as the loading-screen rocket: cream body, coral nose,
 * sky-blue porthole, yellow engines. ~1.5k triangles instead of 12k–234k.
 */
export default function CartoonRocket() {
  const body = useMemo(() => new THREE.LatheGeometry(smooth([[0.001, 0.0], [0.065, 0.012], [0.102, 0.08], [0.11, 0.22], [0.1, 0.38], [0.088, 0.47]]), 28), []);
  const nose = useMemo(() => new THREE.LatheGeometry(smooth([[0.088, 0.47], [0.074, 0.56], [0.046, 0.65], [0.001, 0.72]], 14), 28), []);
  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.28);
    s.lineTo(0.13, 0.02);
    s.lineTo(0.13, -0.04);
    s.lineTo(0, 0.0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false });
  }, []);

  return (
    <group>
      <mesh geometry={body}>
        <meshToonMaterial color={CREAM} />
        <Outline />
      </mesh>
      <mesh geometry={nose}>
        <meshToonMaterial color={CORAL} />
        <Outline />
      </mesh>
      {/* stripe */}
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.112, 0.112, 0.045, 28]} />
        <meshToonMaterial color={CORAL} />
        <Outline />
      </mesh>
      {/* porthole */}
      <group position={[0, 0.33, 0.098]}>
        <mesh>
          <torusGeometry args={[0.05, 0.014, 10, 24]} />
          <meshToonMaterial color={YELLOW} />
          <Outline />
        </mesh>
        <mesh scale={[1, 1, 0.45]}>
          <sphereGeometry args={[0.046, 18, 14]} />
          <meshToonMaterial color={SKY} />
        </mesh>
        <mesh position={[-0.016, 0.018, 0.022]}>
          <sphereGeometry args={[0.011, 8, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* side boosters (match the two side flames + colliders) */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 0.13, 0, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.22, 14]} />
            <meshToonMaterial color={CORAL} />
            <Outline />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <coneGeometry args={[0.036, 0.07, 14]} />
            <meshToonMaterial color={YELLOW} />
            <Outline />
          </mesh>
          <mesh geometry={fin} position={[0, 0.0, -0.017]} scale={[sx * 0.45, 0.7, 1]}>
            <meshToonMaterial color={CORAL} />
            <Outline />
          </mesh>
        </group>
      ))}
      {/* engine bells (the flames come out of these) */}
      {[[0, 0], [-0.13, 0], [0.13, 0]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.012, z]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[i ? 0.034 : 0.05, 0.055, 14]} />
          <meshToonMaterial color={YELLOW} />
          <Outline />
        </mesh>
      ))}
    </group>
  );
}
