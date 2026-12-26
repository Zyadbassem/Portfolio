import * as THREE from "three";
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { useStore } from "../../store";
import { asset } from "./palette";

/**
 * Audio is deliberately lazy:
 *  - nothing is fetched until the scene is up (own LoadingManager, so audio
 *    never holds the loading screen hostage)
 *  - the AudioContext is resumed on the first user gesture (browsers block it before)
 *  - ONE shared listener / ONE buffer cache for the whole app
 */
let listener = null;
export const getListener = () => (listener ??= new THREE.AudioListener());

const loader = new THREE.AudioLoader(new THREE.LoadingManager());
const buffers = new Map();
export function loadBuffer(path) {
  const url = asset(path);
  if (!buffers.has(url)) {
    buffers.set(
      url,
      new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject))
    );
  }
  return buffers.get(url);
}

/** Mount once inside <Canvas>. */
export function useAudioSystem() {
  const camera = useThree((s) => s.camera);
  const muted = useStore((s) => s.muted);

  useEffect(() => {
    const l = getListener();
    camera.add(l);
    return () => camera.remove(l);
  }, [camera]);

  useEffect(() => {
    getListener().setMasterVolume(muted ? 0 : 1);
  }, [muted]);

  useEffect(() => {
    const unlock = () => {
      const ctx = THREE.AudioContext.getContext();
      if (ctx.state === "suspended") ctx.resume();
    };
    const events = ["pointerdown", "keydown", "touchend"];
    events.forEach((e) => window.addEventListener(e, unlock, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, unlock));
  }, []);

  // Ambient bed
  useEffect(() => {
    let audio;
    let cancelled = false;
    loadBuffer("Background/spacenoise.mp3")
      .then((buffer) => {
        if (cancelled) return;
        audio = new THREE.Audio(getListener());
        audio.setBuffer(buffer);
        audio.setLoop(true);
        audio.setVolume(0.12);
        audio.play();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (audio?.isPlaying) audio.stop();
    };
  }, []);
}

/** Fire-and-forget sound effect. */
export function playOneShot(path, volume = 0.5, rate = 1) {
  if (volume <= 0.01) return;
  loadBuffer(path)
    .then((buffer) => {
      const a = new THREE.Audio(getListener());
      a.setBuffer(buffer);
      a.setVolume(volume);
      a.setPlaybackRate(rate);
      a.onEnded = () => {
        a.isPlaying = false;
        a.disconnect();
      };
      a.play();
    })
    .catch(() => {});
}
