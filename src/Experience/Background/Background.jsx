import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import vertexShader from "./sky.vert.glsl";
import fragmentShader from "./sky.frag.glsl";

const SKY_HEIGHT = 70;

/**
 * One camera-locked quad with a painted gradient that follows the rocket's
 * altitude. Replaces the old 100x100-segment photo sphere (and its jpg).
 */
export default function Background() {
  const mesh = useRef();
  const uniforms = useMemo(
    () => ({ uY: { value: 0 }, uTime: { value: 0 }, uSpan: { value: 30 } }),
    []
  );

  useFrame(({ camera, clock }) => {
    mesh.current.position.set(camera.position.x, camera.position.y, -90);
    uniforms.uY.value = camera.position.y;
    uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh ref={mesh} renderOrder={-1000} frustumCulled={false}>
      <planeGeometry args={[320, SKY_HEIGHT]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
