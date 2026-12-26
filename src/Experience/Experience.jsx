import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload, useGLTF, useTexture } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { Suspense, useEffect, useState } from "react";

import Background from "./Background/Background";
import Clouds from "./Background/Clouds";
import Earth from "./Earth/Earth";
import FirstPhase from "./FirstPhase/FirstPhase";
import SecondPhase from "./SecondPhase/SecondPhase";
import ThirdPhase from "./ThirdPhase/ThirdPhase";
import FourthPhase from "./FourthPhase/FourthPhase";
import Stars from "./Globals/Stars";
import SpaceRocket from "./Globals/SpaceRocket";
import MagicWalls from "./Globals/MagicWalls";
import Divider from "./Globals/Divider";
import PhaseGate from "./Globals/PhaseGate";
import { useAudioSystem } from "./Globals/audio";
import { installKeyboard } from "./Globals/controls";
import { updatePointScale } from "./Globals/pointScale";
import { updateOutlineViewport } from "./Globals/toon";
import { asset } from "./Globals/palette";
import { useStore } from "../store";
import { logoUrl } from "./FirstPhase/Project/Skill";

/* Everything that is needed to show the scene is fetched up-front (≈3 MB total),
   so the loading screen is honest and nothing hitches mid-flight. */
[
  "Background/satellites.glb",
  "meteorite/meteorite.glb",
  "ship/spaceship0.glb",
  "ship/spaceship1.glb",
  "spacestation/spacestation.glb",
  "Alien/alien.glb",
  "Alien/alienShip.glb",
].forEach((p) => useGLTF.preload(asset(p)));
["csslogo", "jslogo", "threelogo", "htmllogo", "reactlogo", "expressjslogo"].forEach((l) =>
  useTexture.preload(logoUrl(l))
);

/** Flags the loader that every shader is compiled and every texture uploaded. */
function SceneReady() {
  useEffect(() => {
    const t = setTimeout(() => useStore.getState().setSceneReady(), 150);
    return () => clearTimeout(t);
  }, []);
  return null;
}

/** Keeps shared uniforms / camera / audio / keyboard in sync with the canvas. */
function Systems({ mobile }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  useEffect(() => {
    camera.position.z = mobile ? 10 : 7;
  }, [camera, mobile]);

  useEffect(() => {
    updatePointScale(size.height, dpr, camera.fov);
    updateOutlineViewport(size.width, size.height);
  }, [size, dpr, camera]);

  useAudioSystem();
  useEffect(() => installKeyboard(), []);
  return null;
}

function Experience({ mobile = false }) {
  // 1.5 is visually indistinguishable on this flat art style, but ~30% fewer pixels than 2
  const maxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      flat
      dpr={dpr}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, mobile ? 10 : 7], fov: 35, near: 0.1, far: 150 }}
      style={{ position: "fixed", inset: 0 }}
    >
      {/* Adaptive resolution: if the frame rate drops, render fewer pixels. */}
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        onFallback={() => setDpr(1)}
      />
      <Suspense fallback={null}>
        <Systems mobile={mobile} />
        <ambientLight intensity={1.25} />
        <directionalLight position={[-6, 12, 10]} intensity={2.4} />

        <Background />
        <Stars mobile={mobile} />

        <Physics gravity={[0, 0, 0]}>
          <MagicWalls />

          <PhaseGate max={42}>
            <Earth mobile={mobile} />
          </PhaseGate>
          <PhaseGate max={75}>
            <Clouds />
          </PhaseGate>

          <Divider position={[0, 10, 0]} section="Projects" />
          <PhaseGate min={2} max={85}>
            <FirstPhase position={[0, 20, 0]} mobile={mobile} />
          </PhaseGate>

          <Divider position={[0, 60, 0]} section="Certificates & Skills" />
          <PhaseGate min={42} max={112}>
            <SecondPhase position={[0, 70, mobile ? -30 : -20]} mobile={mobile} />
          </PhaseGate>

          <Divider position={[0, 90, 0]} section="About me" />
          <PhaseGate min={85} max={138}>
            <ThirdPhase position={[0, 110, 0]} mobile={mobile} />
          </PhaseGate>

          <Divider position={[0, 130, 0]} section="Black Hole 👽" />
          <Divider position={[0, 150, 0]} section="Contact" />
          <PhaseGate min={112}>
            <FourthPhase position={[0, 140, 0]} mobile={mobile} />
          </PhaseGate>

          <SpaceRocket cameraFollower />
        </Physics>
        {/* compile every shader / upload every texture now, behind the loading screen */}
        <Preload all />
        <SceneReady />
      </Suspense>
    </Canvas>
  );
}

export default Experience;
