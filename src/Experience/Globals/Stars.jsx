import * as THREE from "three";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { pointScale } from "./pointScale";
import vertexShader from "./shaders/stars.vert.glsl";
import fragmentShader from "./shaders/stars.frag.glsl";

const COLORS = ["#ffffff", "#fff2a8", "#ffc2e2", "#b8ecff", "#d9ccff"].map((c) => new THREE.Color(c));

/** Twinkling cartoon sparkles. One draw call; animation is all in the shader. */
export default function Stars({ mobile = false }) {
  const count = mobile ? 450 : 900;
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScale: pointScale }), []);

  const geometry = useMemo(() => {
    const position = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      position[i * 3] = (Math.random() - 0.5) * 50;
      position[i * 3 + 1] = -6 + Math.random() * 200;
      position[i * 3 + 2] = -10 - Math.random() * 22;
      size[i] = Math.random() < 0.14 ? 0.2 + Math.random() * 0.14 : 0.05 + Math.random() * 0.08;
      phase[i] = Math.random() * Math.PI * 2;
      COLORS[(Math.random() * COLORS.length) | 0].toArray(color, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    return g;
  }, [count]);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
