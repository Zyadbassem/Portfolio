import { setControl } from "../Experience/Globals/controls";

const ARROWS = {
  up: "M12 5l7 8h-4.5v6h-5v-6H5z",
  left: "M5 12l8-7v4.5h6v5h-6V19z",
  right: "M19 12l-8-7v4.5H5v5h6V19z",
  down: "M12 19l-7-8h4.5V5h5v6H19z",
};

function Pad({ name }) {
  const press = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setControl(name, true);
  };
  const release = () => setControl(name, false);
  return (
    <button
      className="dpad__btn"
      aria-label={name}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={ARROWS[name]} />
      </svg>
    </button>
  );
}

export default function PhoneControls({ mobile = true }) {
  if (!mobile) return null;
  return (
    <div className="dpad">
      <Pad name="up" />
      <div>
        <Pad name="left" />
        <Pad name="down" />
        <Pad name="right" />
      </div>
    </div>
  );
}
