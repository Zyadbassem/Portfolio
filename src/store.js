import { create } from "zustand";

const savedMute = (() => {
  try {
    return localStorage.getItem("muted") === "1";
  } catch {
    return false;
  }
})();

/**
 * Tiny global store. Anything that changes every frame stays OUT of here
 * (use refs). Only low-frequency state lives here:
 *  - rocketY: rounded altitude, used to mount/unmount phases + nav highlight
 *  - gravity: black hole gravity toggle
 *  - muted: sound toggle (persisted)
 */
export const useStore = create((set) => ({
  rocketY: 0,
  setRocketY: (rocketY) => set({ rocketY }),

  // loader finished fading -> welcome animation may play
  ready: false,
  setReady: () => set({ ready: true }),
  // all shaders compiled / textures uploaded behind the loading screen
  sceneReady: false,
  setSceneReady: () => set({ sceneReady: true }),

  gravity: true,
  toggleGravity: () => set((s) => ({ gravity: !s.gravity })),

  muted: savedMute,
  toggleMuted: () =>
    set((s) => {
      try {
        localStorage.setItem("muted", s.muted ? "0" : "1");
      } catch {
        /* storage can be unavailable (private mode) */
      }
      return { muted: !s.muted };
    }),
}));
