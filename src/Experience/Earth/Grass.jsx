import * as THREE from "three";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { gradientMap } from "../Globals/toon";
import { INK } from "../Globals/palette";

const GROUND_TOP = -0.1;

// one tapered blade: 3 vertices, uv.y = 0 (root) -> 1 (tip)
const bladeGeometry = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
})();

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying float vH;
  varying vec3 vColor;
  void main() {
    vH = uv.y;
    vec4 p = instanceMatrix * vec4(position, 1.0);
    p.x += sin(uTime * 2.2 + p.x * 1.7 + p.z * 1.3) * 0.07 * vH * vH;
    vColor = instanceColor;
    gl_Position = projectionMatrix * modelViewMatrix * p;
  }
`;
const fragmentShader = /* glsl */ `
  varying float vH;
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor * (0.72 + 0.4 * vH), 1.0);
  }
`;

const stemGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 5);
const headGeo = new THREE.SphereGeometry(1, 10, 8);

export default function Grass({ mobile = false }) {
  const blades = useRef();
  const stems = useRef();
  const heads = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const count = mobile ? 3000 : 7000;
  const flowers = mobile ? 60 : 140;

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    const greens = ["#52c95f", "#6fdc6a", "#8aea5f", "#3fb36b"];
    const spot = () => {
      let x, z;
      do {
        x = (Math.random() - 0.5) * 30;
        z = -7 + Math.random() * 10.5; // stops well before the camera
      } while (Math.hypot(x, z) < 0.75); // keep the pad clear
      return [x, z];
    };
    for (let i = 0; i < count; i++) {
      const [x, z] = spot();
      d.position.set(x, GROUND_TOP, z);
      d.rotation.set(0, Math.random() * Math.PI, 0);
      const h = 0.07 + Math.random() * 0.12;
      d.scale.set(0.05 + Math.random() * 0.03, h, 1);
      d.updateMatrix();
      blades.current.setMatrixAt(i, d.matrix);
      blades.current.setColorAt(i, col.set(greens[i % greens.length]));
    }
    blades.current.instanceMatrix.needsUpdate = true;
    blades.current.instanceColor.needsUpdate = true;

    const heads_ = ["#ff8fc8", "#ffd23f", "#ffffff", "#ff7a6b", "#b69cff"];
    for (let i = 0; i < flowers; i++) {
      const [x, z] = spot();
      const h = 0.1 + Math.random() * 0.08;
      d.rotation.set(0, 0, 0);
      d.position.set(x, GROUND_TOP + h / 2, z);
      d.scale.set(1, h, 1);
      d.updateMatrix();
      stems.current.setMatrixAt(i, d.matrix);
      d.position.set(x, GROUND_TOP + h, z);
      d.scale.setScalar(0.045 + Math.random() * 0.02);
      d.updateMatrix();
      heads.current.setMatrixAt(i, d.matrix);
      heads.current.setColorAt(i, col.set(heads_[i % heads_.length]));
    }
    stems.current.instanceMatrix.needsUpdate = true;
    heads.current.instanceMatrix.needsUpdate = true;
    heads.current.instanceColor.needsUpdate = true;
  }, [count, flowers]);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group>
      {/* the island: grass cap on top, dirt sides */}
      <RigidBody type="fixed" position={[0, -0.2, 0]} colliders={false} restitution={0.5}>
        <CuboidCollider args={[25, 0.1, 7.5]} />
        <mesh>
          <boxGeometry args={[50, 0.2, 15]} />
          {["#b9703f", "#b9703f", "#78d964", "#8a5230", "#b9703f", "#b9703f"].map((c, i) => (
            <meshToonMaterial key={i} attach={`material-${i}`} color={c} gradientMap={gradientMap} />
          ))}
        </mesh>
      </RigidBody>
      {/* launch pad ring */}
      <mesh position={[0, GROUND_TOP + 0.004, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.34, 32]} />
        <meshBasicMaterial color={INK} />
      </mesh>
      <mesh position={[0, GROUND_TOP + 0.006, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 32]} />
        <meshBasicMaterial color="#d9d3ee" />
      </mesh>

      <instancedMesh key={count} ref={blades} args={[bladeGeometry, undefined, count]} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={stems} args={[stemGeo, undefined, flowers]} frustumCulled={false}>
        <meshBasicMaterial color="#2f9e57" />
      </instancedMesh>
      <instancedMesh ref={heads} args={[headGeo, undefined, flowers]} frustumCulled={false}>
        <meshToonMaterial gradientMap={gradientMap} />
      </instancedMesh>
    </group>
  );
}
