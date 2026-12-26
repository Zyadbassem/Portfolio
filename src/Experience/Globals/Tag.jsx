import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useActive } from "./PhaseGate";

/**
 * Cartoon DOM label pinned to a 3D position.
 * Non-"transform" Html = a single translate3d per frame (cheap), always faces
 * the camera, and scales with distance. `ui` keeps it proportional to the
 * viewport height so it doesn't look tiny on big monitors.
 */
export default function Tag({ position, factor = 10, children, ...props }) {
  const height = useThree((s) => s.size.height);
  const ui = Math.min(Math.max(height / 720, 0.75), 1.6);
  const active = useActive();
  if (!active) return null;
  return (
    <Html
      center
      position={position}
      distanceFactor={factor * ui}
      zIndexRange={[20, 0]}
      {...props}
    >
      {children}
    </Html>
  );
}
