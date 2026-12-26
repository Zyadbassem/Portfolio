import { useStore } from "../../store";
import Tag from "./Tag";

/** Floating section sign. Only mounted while the rocket is nearby. */
export default function Divider({ position, section = "Projects" }) {
  const near = useStore((s) => Math.abs(s.rocketY - position[1]) < 28);
  if (!near) return null;
  return (
    <Tag position={position} factor={10}>
      <h2 className="divider">
        <i>✦</i>
        {section}
        <i>✦</i>
      </h2>
    </Tag>
  );
}
