import { useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useToonGLTF } from "../../Globals/toon";
import { getListener, loadBuffer } from "../../Globals/audio";
import { asset } from "../../Globals/palette";
import { useActive } from "../../Globals/PhaseGate";

const SHIP = asset("Alien/alienShip.glb");
const ALIEN = asset("Alien/alien.glb");

function AlienScene({ position = [0, 0, 0] }) {
  const ship = useToonGLTF(SHIP);
  const alien = useToonGLTF(ALIEN);
  const group = useRef();
  const active = useActive();
  const alienRef = useRef();
  const { actions, clips } = useAnimations(alien.animations, alienRef);

  // the alien's song – only fetched and played while you're up here
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let audio;
    loadBuffer("Alien/alienSong.mp3")
      .then((buf) => {
        if (cancelled) return;
        audio = new THREE.PositionalAudio(getListener());
        audio.setBuffer(buf);
        audio.setLoop(true);
        audio.setRefDistance(5);
        audio.setMaxDistance(10);
        audio.setRolloffFactor(2);
        group.current.add(audio);
        audio.play();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (audio) {
        if (audio.isPlaying) audio.stop();
        audio.removeFromParent();
      }
    };
  }, [active]);

  useEffect(() => {
    const action = clips.length ? actions?.[clips[0].name] : null;
    if (!action) return;
    action.reset().fadeIn(0.5).play();
    return () => action.fadeOut(0.2);
  }, [actions, clips]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current.rotation.x = Math.sin(t) * 0.1;
    group.current.rotation.z = Math.cos(t) * 0.1;
  });

  return (
    <group position={position} ref={group}>
      <primitive object={ship.scene} scale={4} />
      <primitive object={alien.scene} position={[2, 0.1, 2]} ref={alienRef} />
    </group>
  );
}

export default AlienScene;
