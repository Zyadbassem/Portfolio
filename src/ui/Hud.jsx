import { useEffect, useState } from "react";
import { controls } from "../Experience/Globals/controls";
import { useStore } from "../store";

export default function Hud({ mobile }) {
  const muted = useStore((s) => s.muted);
  const toggleMuted = useStore((s) => s.toggleMuted);
  const [hint, setHint] = useState(!controls.touched);

  useEffect(() => {
    const hide = () => setHint(false);
    window.addEventListener("controls-touched", hide);
    const t = setTimeout(hide, 20000);
    return () => {
      window.removeEventListener("controls-touched", hide);
      clearTimeout(t);
    };
  }, []);

  return (
    <>
      <button
        className="btn hud__sound"
        onClick={toggleMuted}
        aria-pressed={!muted}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
      >
        {muted ? "🔇" : "🔊"}
      </button>
      {hint && !mobile && (
        <div className="hud__hint" aria-hidden="true">
          <kbd>↑</kbd> <kbd>←</kbd> <kbd>→</kbd> or <kbd>W</kbd> <kbd>A</kbd> <kbd>D</kbd> to fly your rocket
        </div>
      )}
    </>
  );
}
