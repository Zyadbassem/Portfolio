import { createContext, useContext, useRef } from "react";
import { useStore } from "../../store";

const ActiveContext = createContext(true);

/** true while the surrounding phase is near the rocket */
export const useActive = () => useContext(ActiveContext);

/** same value as a ref, for reading inside useFrame without re-subscribing */
export function useActiveRef() {
  const active = useActive();
  const ref = useRef(active);
  ref.current = active;
  return ref;
}

/**
 * Phases are mounted ONCE (and pre-compiled behind the loading screen), then simply
 * hidden when the rocket is far away. Hidden = zero draw calls, paused animation,
 * no DOM labels. Un-mounting/re-mounting was what caused the hitches when
 * flying between sections (new shaders, geometry and textures every time).
 */
export default function PhaseGate({ min = -Infinity, max = Infinity, children }) {
  const near = useStore((s) => s.rocketY > min && s.rocketY < max);
  return (
    <ActiveContext.Provider value={near}>
      <group visible={near}>{children}</group>
    </ActiveContext.Provider>
  );
}
