import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { getLabelTexture } from "../../Globals/labelTexture";
import { playOneShot } from "../../Globals/audio";
import { useActiveRef } from "../../Globals/PhaseGate";

const N = 16;
const SPEED = 5;
const MAX_TRAVEL = 46;

const streakGeo = new THREE.PlaneGeometry(1, 1);
const headGeo = new THREE.SphereGeometry(1, 10, 8);
const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

function streakTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 16;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.7, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,1)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(0, 2, 128, 12, 6);
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

/**
 * Pool of 16 laser bolts: 2 instanced meshes + 16 label sprites, updated in one useFrame.
 * (was: 1500 points + 1 DOM node + 1 audio node + 1 gsap tween PER bullet, created/destroyed constantly)
 */
export default function Bullets({ api, groupRef }) {
  const streaks = useRef();
  const heads = useRef();
  const sprites = useRef([]);
  const camera = useThree((s) => s.camera);
  const slots = useRef(
    Array.from({ length: N }, () => ({ on: false, x: 0, y: 0, z: 0, dir: 1, travelled: 0 }))
  );
  const cursor = useRef(0);
  const active = useActiveRef();
  const tex = useMemo(streakTexture, []);

  useEffect(() => {
    streaks.current.count = N;
    for (let i = 0; i < N; i++) {
      streaks.current.setMatrixAt(i, ZERO);
      heads.current.setMatrixAt(i, ZERO);
      streaks.current.setColorAt(i, _c.set("#fff"));
      heads.current.setColorAt(i, _c.set("#fff"));
    }
  }, []);

  useEffect(() => {
    api.current = {
      fire(from, to, color, skill) {
        const i = cursor.current++ % N; // recycle the oldest slot if all busy
        const s = slots.current[i];
        s.on = true;
        s.x = from.x;
        s.y = from.y;
        s.z = from.z;
        s.dir = Math.sign(to.x - from.x) || 1;
        s.travelled = 0;
        streaks.current.setColorAt(i, _c.set(color));
        heads.current.setColorAt(i, _c.set("#ffffff"));
        streaks.current.instanceColor.needsUpdate = true;
        heads.current.instanceColor.needsUpdate = true;
        const { tex: label, aspect } = getLabelTexture(skill, color);
        const sp = sprites.current[i];
        sp.material.map = label;
        sp.material.needsUpdate = true;
        sp.scale.set(0.75 * aspect, 0.75, 1);
        sp.visible = true;
        // laser sound, louder when the camera is close
        const w = groupRef.current.localToWorld(_p.set(from.x, from.y, from.z));
        const d = Math.hypot(camera.position.x - w.x, camera.position.y - w.y);
        playOneShot("ship/laserShot.mp3", 0.5 * Math.max(0, 1 - d / 22), 0.95 + Math.random() * 0.1);
      },
    };
    return () => {
      api.current = null;
    };
  }, [api, camera, groupRef]);

  useFrame((_, delta) => {
    if (!active.current) return;
    const dt = Math.min(delta, 1 / 20);
    for (let i = 0; i < N; i++) {
      const s = slots.current[i];
      const sp = sprites.current[i];
      if (!s.on) continue;
      s.x += s.dir * SPEED * dt;
      s.travelled += SPEED * dt;
      if (s.travelled > MAX_TRAVEL) {
        s.on = false;
        sp.visible = false;
        streaks.current.setMatrixAt(i, ZERO);
        heads.current.setMatrixAt(i, ZERO);
        continue;
      }
      _q.identity();
      _m.compose(_p.set(s.x - s.dir * 0.65, s.y, s.z), _q, _s.set(s.dir * 1.3, 0.11, 1));
      streaks.current.setMatrixAt(i, _m);
      _m.compose(_p.set(s.x, s.y, s.z), _q, _s.setScalar(0.075));
      heads.current.setMatrixAt(i, _m);
      sp.position.set(s.x - s.dir * 0.7, s.y + 0.65, s.z);
    }
    streaks.current.instanceMatrix.needsUpdate = true;
    heads.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={streaks} args={[streakGeo, undefined, N]} frustumCulled={false}>
        <meshBasicMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[headGeo, undefined, N]} frustumCulled={false}>
        <meshBasicMaterial />
      </instancedMesh>
      {Array.from({ length: N }, (_, i) => (
        <sprite key={i} ref={(r) => (sprites.current[i] = r)} visible={false}>
          <spriteMaterial transparent depthWrite={false} />
        </sprite>
      ))}
    </>
  );
}
