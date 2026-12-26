import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { useToonGLTF } from "../../Globals/toon";
import { asset } from "../../Globals/palette";

const URL = asset("spacestation/spacestation.glb");

const panel = (x, y, z, ry) => ({ position: [x, y, z], rotation: [0, ry * Math.PI, 0] });
const PANELS = [
  panel(2.31, -4.2, 6.18, 0.11),
  panel(6.56, -4.2, 1.76, 0.39),
  panel(4.49, -3.92, -5.17, 0.76),
  panel(-2.18, -4.19, -6.33, 1.1),
  panel(-6.86, -4.19, -1.4, 1.46),
  panel(-4.18, -4.19, 5.56, 0.78),
];

function SpaceStation({ position = [0, 0, 0] }) {
  const group = useRef();
  const { scene } = useToonGLTF(URL);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const g = group.current;
    g.rotation.x = Math.sin(t) * 0.1;
    g.rotation.z = Math.cos(t) * 0.1;
    g.rotation.y -= 0.3 * dt; // same speed as 0.005/frame @60fps, but refresh-rate independent
  });

  return (
    <group position={position} ref={group} scale={0.4}>
      <primitive object={scene} scale={2} />
      {PANELS.map((p, i) => (
        <mesh key={i} position={p.position} rotation={p.rotation} scale={[4, 3.5, 1]}>
          <planeGeometry />
          <meshToonMaterial color="#8fd8ff" side={2} />
        </mesh>
      ))}
    </group>
  );
}

export default SpaceStation;
