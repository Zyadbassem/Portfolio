import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { asset } from "../../Globals/palette";

export const logoUrl = (logo) => asset(`project_assets/logos/${logo}.webp`);

/** A tech logo on a round sticker, orbiting its planet. */
function Skill({ logo = "reactlogo", radius = 2, offset = 0 }) {
  const ref = useRef();
  const texture = useTexture(logoUrl(logo), (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + offset;
    const g = ref.current;
    g.position.x = Math.sin(t) * radius;
    g.position.z = Math.cos(t) * radius;
    g.position.y = Math.sin(t * 1.7) * 0.18; // bob
    g.rotation.z = Math.sin(t * 0.9) * 0.18;
  });

  const aspect = texture.image ? texture.image.width / texture.image.height : 1;
  const h = 0.46;
  return (
    <group ref={ref}>
      <mesh position={[0, 0, -0.004]}>
        <circleGeometry args={[0.49, 28]} />
        <meshBasicMaterial color="#1d1a4a" />
      </mesh>
      <mesh>
        <circleGeometry args={[0.44, 28]} />
        <meshBasicMaterial color="#fff6e5" />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[Math.min(h * aspect, 0.6), h]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.1} />
      </mesh>
    </group>
  );
}

export default Skill;
