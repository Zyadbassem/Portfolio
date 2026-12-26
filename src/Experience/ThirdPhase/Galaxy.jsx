import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { pointScale } from "../Globals/pointScale";
import vertexShader from "../Globals/shaders/galaxy.vert.glsl";
import fragmentShader from "../Globals/shaders/galaxy.frag.glsl";

/**
 * Spiral of confetti dots. Per-point motion + twinkle run in the vertex shader,
 * so the cost is one draw call regardless of `count`.
 */
function Galaxy({
  position = [0, 0, 0],
  scale = [1, 1, 1],
  rotation = [0, 0, 0],
  inColor = "#fff",
  outColor = "#000",
  spinning = 1,
  countp = 12000,
  radiusp = 3,
  randomnessp = 10,
  branchesp = 3,
  blackHole = false,
  size = 0.07,
  spin = 0.02,
}) {
  const ref = useRef();
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uScale: pointScale, uSize: { value: size } }),
    [size]
  );

  const geometry = useMemo(() => {
    const count = countp;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const speeds = new Float32Array(count);
    const cIn = new THREE.Color(inColor);
    const cOut = new THREE.Color(outColor);
    const mixed = new THREE.Color();
    const rnd = () => Math.pow(Math.random(), randomnessp) * (Math.random() < 0.5 ? -1 : 1);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = Math.random() * radiusp;
      const spinAngle = r * spinning;
      const branch = ((i % branchesp) / branchesp) * Math.PI * 2;
      positions[i3] = Math.cos(branch + spinAngle) * r + rnd();
      positions[i3 + 1] = blackHole ? 0 : rnd();
      positions[i3 + 2] = Math.sin(branch + spinAngle) * r + rnd();
      mixed.copy(cIn).lerp(cOut, r / radiusp);
      mixed.toArray(colors, i3);
      scales[i] = 0.5 + Math.random();
      speeds[i] = Math.random() - 0.5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    return g;
  }, [countp, radiusp, branchesp, spinning, randomnessp, inColor, outColor, blackHole]);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    ref.current.rotation.y = clock.elapsedTime * spin;
  });

  return (
    <points ref={ref} geometry={geometry} position={position} rotation={rotation} scale={scale} frustumCulled={false}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
      />
    </points>
  );
}

export default Galaxy;
