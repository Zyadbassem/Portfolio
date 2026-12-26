import { useStore } from "../../store";
import Tag from "../Globals/Tag";

function GravityController({ position = [0, 0, 0], mobile }) {
  const gravity = useStore((s) => s.gravity);
  const toggle = useStore((s) => s.toggleGravity);
  return (
    <Tag position={position} factor={10}>
      <button className={"btn " + (gravity ? "btn--mint" : "btn--grey")} onClick={toggle}>
        Black hole gravity: {gravity ? "ON" : "OFF"}
        <small>{mobile ? "tap to toggle" : "or press H"}</small>
      </button>
    </Tag>
  );
}

export default GravityController;
