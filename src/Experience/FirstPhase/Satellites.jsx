import { useEffect, useMemo, useRef } from "react";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { useToonGLTF } from "../Globals/toon";
import { asset } from "../Globals/palette";

const URL = asset("Background/satellites.glb");
const COUNT = 7;

/** Physical junk drifting between the planets – the rocket can bump into it. */
function Satellites() {
  const { scene } = useToonGLTF(URL);
  const bodies = useRef([]);

  const satellites = useMemo(
    () =>
      Array.from({ length: COUNT }, () => ({
        clone: scene.clone(true), // toon materials + outline hulls are shared, not duplicated
        position: [(Math.random() - 0.5) * 5, Math.random() * 30, 0],
        rotation: [0, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2],
      })),
    [scene]
  );

  useEffect(() => {
    bodies.current.forEach((b) => b?.applyTorqueImpulse({ x: 0, y: 0.005, z: 0 }, true));
  }, [satellites]);

  return (
    <>
      {satellites.map((sat, i) => (
        <RigidBody
          key={i}
          ref={(r) => (bodies.current[i] = r)}
          colliders={false}
          position={sat.position}
          rotation={sat.rotation}
          canSleep
          restitutionCombineRule="multiply"
          lockTranslations={[false, false, true]}
        >
          <primitive object={sat.clone} scale={0.1} />
          <CylinderCollider args={[0.4, 0.225]} position={[0.15, 0, -0.2]} rotation={[Math.PI * 0.45, 0, Math.PI * 0.2]} />
          <CuboidCollider args={[0.45, 0.025, 0.25]} position={[0.78, -0.055, 0.06]} rotation={[Math.PI * -2.58, Math.PI * 0.04, Math.PI * 0.83]} />
          <CuboidCollider args={[0.45, 0.025, 0.25]} position={[-0.385, -0.115, -0.655]} rotation={[Math.PI * -2.58, Math.PI * 0.04, Math.PI * 0.83]} />
        </RigidBody>
      ))}
    </>
  );
}

export default Satellites;
