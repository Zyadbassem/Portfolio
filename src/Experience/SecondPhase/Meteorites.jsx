import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useActiveRef } from "../Globals/PhaseGate";
import { useToonGLTF } from "../Globals/toon";
import { pointScale } from "../Globals/pointScale";
import { getListener, loadBuffer } from "../Globals/audio";
import { asset } from "../Globals/palette";
import trailVert from "../Globals/shaders/trail.vert.glsl";
import trailFrag from "../Globals/shaders/trail.frag.glsl";

const URL = asset("meteorite/meteorite.glb");
const TRAIL_POINTS = 110;

function spawn(m, scatter) {
  const speed = 0.8 + Math.random() * 0.9;
  m.vx = -(9 + Math.random() * 7) * speed;
  m.vy = -(8 + Math.random() * 5) * speed;
  const progress = scatter ? Math.random() * 0.9 : 0; // first wave starts mid-flight
  m.x = 18 + Math.random() * 10 + -m.vx * progress * 1.4;
  m.y = 8 + Math.random() * 14 + -m.vy * progress * 1.4;
  m.z = (Math.random() - 0.5) * 5;
  m.spin = (Math.random() - 0.5) * 2;
  m.fresh = true;
}

/**
 * Meteorites are pure scenery (z = -20, the rocket lives at z = 0), so they are
 * plain meshes moved in ONE useFrame – no rigid bodies, no setState per frame.
 */
function Meteorites({ count = 3 }) {
  const { scene } = useToonGLTF(URL);
  const models = useMemo(() => Array.from({ length: count }, () => scene.clone(true)), [scene, count]);
  const groups = useRef([]);
  const trails = useRef([]);
  const audios = useRef([]);
  const active = useActiveRef();
  const state = useRef(
    Array.from({ length: count }, () => {
      const m = {};
      spawn(m, true);
      return m;
    })
  );

  const trailGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const rand = new Float32Array(TRAIL_POINTS * 4).map(() => Math.random());
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3));
    return g;
  }, []);
  const trailMaterials = useMemo(
    () =>
      Array.from({ length: count }, () =>
        new THREE.ShaderMaterial({
          vertexShader: trailVert,
          fragmentShader: trailFrag,
          uniforms: {
            uTime: { value: 0 },
            uScale: pointScale,
            uLife: { value: 0.5 },
            uVel: { value: new THREE.Vector3() },
          },
          transparent: true,
          depthWrite: false,
        })
      ),
    [count]
  );

  // positional whoosh per meteorite (lazy)
  useEffect(() => {
    let cancelled = false;
    loadBuffer("meteorite/asteroidsound0.mp3")
      .then((buf) => {
        if (cancelled) return;
        audios.current = groups.current.map((g) => {
          const a = new THREE.PositionalAudio(getListener());
          a.setBuffer(buf);
          a.setRefDistance(5);
          a.setMaxDistance(10);
          a.setRolloffFactor(2);
          a.setVolume(0.25 + Math.random() * 0.2);
          a.setPlaybackRate(0.8 + Math.random() * 0.4);
          g.add(a);
          return a;
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      audios.current.forEach((a) => {
        if (a.isPlaying) a.stop();
        a.removeFromParent();
      });
      audios.current = [];
    };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!active.current) return;
    const dt = Math.min(delta, 1 / 20);
    state.current.forEach((m, i) => {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -14 || m.x < -34) spawn(m, false);
      const g = groups.current[i];
      g.position.set(m.x, m.y, m.z);
      g.rotation.z += m.spin * dt;
      const u = trailMaterials[i].uniforms;
      u.uTime.value = clock.elapsedTime;
      u.uVel.value.set(m.vx, m.vy, 0);
      if (m.fresh) {
        m.fresh = false;
        const a = audios.current[i];
        if (a && !a.isPlaying) a.play();
      }
    });
  });

  return (
    <group>
      {models.map((model, i) => (
        <group key={i}>
          <group ref={(r) => (groups.current[i] = r)}>
            <primitive object={model} scale={0.3} rotation={[0, 0, Math.PI * 0.25]} />
          </group>
          {/* trail follows the meteorite but doesn't spin with it */}
          <TrailFollower groups={groups} trails={trails} index={i} geometry={trailGeometry} material={trailMaterials[i]} />
        </group>
      ))}
    </group>
  );
}

function TrailFollower({ groups, trails, index, geometry, material }) {
  const ref = useRef();
  useFrame(() => {
    const g = groups.current[index];
    if (g) ref.current.position.copy(g.position);
  });
  return (
    <points
      ref={(r) => {
        ref.current = r;
        trails.current[index] = r;
      }}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}

export default Meteorites;
