import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderCollider, RigidBody } from "@react-three/rapier";
import CartoonRocket from "./CartoonRocket";
import RocketFlame from "./RocketFlame";
import Exhaust from "./Exhaust";
import { controls } from "./controls";
import { damp, makeSpring, stepSpring } from "./motion";
import { getListener, loadBuffer } from "./audio";
import { useStore } from "../../store";

// flight model – same constants as the original
const MAX_VELOCITY = 3;
const THRUST_FORCE = 0.008;
const STEERING_FORCE = 0.03;
const BLACK_HOLE = { x: 0, y: 140 };
const MAX_ATTRACTION_DISTANCE = 15;

function blackHolePull(x, y, out) {
  const fx = BLACK_HOLE.x - x;
  const fy = BLACK_HOLE.y - y;
  const dis = Math.hypot(fx, fy);
  out.x = out.y = 0;
  if (dis < 1 || dis > MAX_ATTRACTION_DISTANCE) return out;
  const k = ((MAX_ATTRACTION_DISTANCE - dis) / MAX_ATTRACTION_DISTANCE) * 0.2;
  if (Math.abs(fx) >= 1 || Math.abs(fy) < 1) out.x = Math.sign(fx) * k;
  if (Math.abs(fy) >= 1 || Math.abs(fx) < 1) out.y = Math.sign(fy) * k;
  return out;
}

function SpaceRocket({ cameraFollower = true }) {
  const body = useRef();
  const visual = useRef();
  const thrust = useRef(0); // 0..1, smoothed – drives flames, smoke, sound, squash
  const tilt = useRef(0);
  const target = useRef({ x: 0, y: 0 });
  const pull = useRef({ x: 0, y: 0 });
  const squash = useRef(makeSpring(0));
  const lastBucket = useRef(-999);
  const engine = useRef(null);

  // engine hum (lazy, volume follows thrust)
  useEffect(() => {
    let cancelled = false;
    let audio;
    loadBuffer("spacerocket/rocketmovingnoise.mp3")
      .then((buf) => {
        if (cancelled) return;
        audio = new THREE.Audio(getListener());
        audio.setBuffer(buf);
        audio.setLoop(true);
        audio.setVolume(0);
        audio.play();
        engine.current = audio;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      engine.current = null;
      if (audio?.isPlaying) audio.stop();
    };
  }, []);

  useFrame(({ camera }, delta) => {
    const rb = body.current;
    if (!rb) return;
    const dt = Math.min(delta, 1 / 20);
    const k = dt * 60; // "frames" worth of time, keeps feel identical at 60/120/144Hz
    const vel = rb.linvel();
    const pos = rb.translation();
    const t = target.current;
    const auto = controls.target !== null;

    /* ---- vertical ---- */
    if (auto) {
      const dist = controls.target - pos.y;
      if (Math.abs(dist) < 0.35) {
        // arrived: brake hard instead of coasting past the target
        controls.target = null;
        t.x = t.y = 0;
      } else {
        t.y = Math.sign(dist) * Math.min(Math.abs(dist) * 3, MAX_VELOCITY * 4);
        t.x = damp(t.x, 0, 6, dt);
      }
    } else if (controls.up) t.y = Math.min(t.y + 0.1 * k, MAX_VELOCITY);
    else if (controls.down) t.y = Math.max(t.y - 0.1 * k, -MAX_VELOCITY);
    else t.y = Math.abs(t.y) < 0.01 * k ? 0 : t.y - Math.sign(t.y) * 0.01 * k;

    /* ---- black hole gravity ---- */
    if (!auto && useStore.getState().gravity) {
      const f = blackHolePull(pos.x, pos.y, pull.current);
      if (f.x || f.y) {
        t.x = THREE.MathUtils.clamp(t.x + f.x * k, -MAX_VELOCITY * 3, MAX_VELOCITY * 3);
        t.y = THREE.MathUtils.clamp(t.y + f.y * k, -MAX_VELOCITY * 2, MAX_VELOCITY * 2);
      }
    }

    /* ---- horizontal ---- */
    let steer = 0;
    if (controls.left) {
      t.x = Math.max(t.x - 0.03 * k, -MAX_VELOCITY);
      steer = 1;
    } else if (controls.right) {
      t.x = Math.min(t.x + 0.03 * k, MAX_VELOCITY);
      steer = -1;
    } else if (!auto) t.x *= Math.pow(0.95, k);

    const lerpF = Math.min(0.7, dt * 10);
    rb.setLinvel(
      { x: THREE.MathUtils.lerp(vel.x, t.x, lerpF), y: THREE.MathUtils.lerp(vel.y, t.y, lerpF), z: 0 },
      true
    );

    const thrusting = controls.up || auto;
    if (thrusting) rb.applyImpulse({ x: 0, y: THRUST_FORCE * k, z: 0 }, true);
    if (controls.up && !auto && steer) rb.applyImpulse({ x: -steer * STEERING_FORCE * k, y: 0, z: 0 }, true);

    /* ---- animation-style juice (visual only, physics body never rotates) ---- */
    const prev = thrust.current;
    thrust.current = damp(thrust.current, thrusting ? 1 : 0, thrusting ? 14 : 6, dt);
    if (prev < 0.3 && thrust.current >= 0.3) squash.current.v += 2.2; // ignition kick
    tilt.current = damp(tilt.current, steer * 0.16 + (auto ? 0 : -t.x * 0.03), 8, dt);
    const sq = stepSpring(squash.current, 0, dt, 150, 9);
    const stretch = thrust.current * 0.06 + sq * 0.08;
    const v = visual.current;
    v.rotation.z = tilt.current;
    v.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
    v.position.y = Math.sin(performance.now() * 0.0026) * 0.012 * (1 - thrust.current); // idle hover

    if (engine.current) engine.current.setVolume(0.3 * thrust.current);

    /* ---- camera ---- */
    if (cameraFollower) {
      camera.position.y = damp(camera.position.y, pos.y + 1, 6, dt);
      camera.position.x = damp(camera.position.x, pos.x, 6, dt);
    }

    // publish a coarse altitude (only touches React when it actually changes)
    const bucket = Math.round(pos.y);
    if (bucket !== lastBucket.current) {
      lastBucket.current = bucket;
      useStore.getState().setRocketY(bucket);
    }
  });

  return (
    <>
      <RigidBody
        ref={body}
        position={[0, 0.1, -0.05]}
        mass={30}
        colliders={false}
        lockRotations
        linearDamping={0.8}
        angularDamping={2}
        lockTranslations={[false, false, true]}
      >
        <CylinderCollider args={[0.3, 0.1]} position={[0, 0.3, 0.08]} />
        <CylinderCollider args={[0.1, 0.05]} position={[0.121, 0.1, 0.2]} />
        <CylinderCollider args={[0.1, 0.05]} position={[-0.121, 0.1, 0.2]} />
        <CylinderCollider args={[0.1, 0.05]} position={[0.1, 0.1, -0.05]} />
        <CylinderCollider args={[0.1, 0.05]} position={[-0.1, 0.1, -0.05]} />

        <group ref={visual} position-z={0.08}>
          <CartoonRocket />
          <RocketFlame position={[0, -0.04, 0]} thrustRef={thrust} phase={0} />
          <RocketFlame position={[0.13, -0.04, 0]} thrustRef={thrust} phase={2} small />
          <RocketFlame position={[-0.13, -0.04, 0]} thrustRef={thrust} phase={4} small />
        </group>
      </RigidBody>
      <Exhaust bodyRef={body} thrustRef={thrust} />
    </>
  );
}

export default SpaceRocket;
