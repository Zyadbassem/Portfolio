import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useToonGLTF } from "../../Globals/toon";
import { damp } from "../../Globals/motion";
import { useActive } from "../../Globals/PhaseGate";
import { asset } from "../../Globals/palette";

function SpaceShip({
  position = [-5, 0, 0],
  pointA = { x: -5, y: 0, z: 0 },
  pointB = { x: -3, y: 4, z: 0 },
  pointC = { x: -7, y: 2, z: 0 },
  rotation = [0, 0, 0],
  fire = () => {},
  speed = 1,
  skillsAndColors,
  modelNum = 1,
}) {
  const { scene } = useToonGLTF(asset(`ship/spaceship${modelNum}.glb`));
  const mover = useRef(); // gsap moves this
  const lean = useRef(); // leans into the motion
  const last = useRef({ x: position[0], y: position[1] });
  const tlRef = useRef(null);
  const active = useActive();
  const fireRef = useRef(fire);
  fireRef.current = fire;

  useEffect(() => {
    const shoot = (p, i) => () => {
      const dir = p.x > 0 ? -1 : 1;
      fireRef.current(
        { x: p.x, y: p.y + 0.8, z: p.z },
        { x: p.x + dir * 50, y: p.y + 0.8, z: p.z },
        skillsAndColors[i].color,
        skillsAndColors[i].skill
      );
    };
    const move = (p) => ({
      duration: speed,
      x: p.x,
      y: p.y,
      z: p.z,
      ease: "back.inOut(1.4)",
    });
    const tl = gsap.timeline({ repeat: -1, paused: true });
    tlRef.current = tl;
    tl.to({}, { duration: 0.5 })
      .to(mover.current.position, move(pointB))
      .call(shoot(pointB, 0))
      .to({}, { duration: 0.5 })
      .to(mover.current.position, move(pointC))
      .call(shoot(pointC, 1))
      .to({}, { duration: 0.5 })
      .to(mover.current.position, move(pointA))
      .call(shoot(pointA, 2));
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the battle only plays while you can actually see it
  useEffect(() => {
    tlRef.current?.paused(!active);
  }, [active]);

  useFrame(({ clock }, dt) => {
    if (!active) return;
    const p = mover.current.position;
    const vx = (p.x - last.current.x) / Math.max(dt, 1e-4);
    const vy = (p.y - last.current.y) / Math.max(dt, 1e-4);
    last.current.x = p.x;
    last.current.y = p.y;
    lean.current.rotation.z = damp(lean.current.rotation.z, -vx * 0.03, 8, dt);
    lean.current.rotation.x = damp(lean.current.rotation.x, vy * 0.015, 8, dt);
    lean.current.position.y = Math.sin(clock.elapsedTime * 2.4 + position[0]) * 0.08; // idle bob
  });

  return (
    <group ref={mover} position={position}>
      <group ref={lean}>
        <primitive object={scene} scale={2} rotation={rotation} />
      </group>
    </group>
  );
}

export default SpaceShip;
