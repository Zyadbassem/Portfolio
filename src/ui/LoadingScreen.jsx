import { useProgress } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";

function Rocket() {
  return (
    <svg className="loader__rocket" viewBox="0 0 120 170" aria-hidden="true">
      <g stroke="#1d1a4a" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path className="loader__flame" d="M46 128 Q60 172 74 128Z" fill="#ff9f43" />
        <path d="M28 112 L8 140 L36 128Z" fill="#ff7a6b" />
        <path d="M92 112 L112 140 L84 128Z" fill="#ff7a6b" />
        <path d="M60 8 C92 30 100 72 92 114 H28 C20 72 28 30 60 8Z" fill="#fff6e5" />
        <path d="M60 8 C72 17 80 28 85 42 H35 C40 28 48 17 60 8Z" fill="#ff7a6b" />
        <circle cx="60" cy="72" r="15" fill="#5cc8ff" />
        <path d="M42 114 H78 L72 128 H48Z" fill="#ffd23f" />
      </g>
      <circle cx="55" cy="68" r="3" fill="#fff" />
    </svg>
  );
}

export default function LoadingScreen() {
  const { progress, active } = useProgress();
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);
  const done = useRef(false);
  const sceneReady = useStore((s) => s.sceneReady);

  // finished loading? (latched: later lazy loads never bring the screen back)
  useEffect(() => {
    if (done.current || active || progress < 100 || !sceneReady) return;
    done.current = true;
    useStore.getState().setReady();
    setFading(true);
    const t = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(t);
  }, [progress, active, sceneReady]);

  // failsafe: never trap the visitor behind a stuck asset
  useEffect(() => {
    const t = setTimeout(() => {
      done.current = true;
      useStore.getState().setReady();
      setFading(true);
      setTimeout(() => setGone(true), 600);
    }, 25000);
    return () => clearTimeout(t);
  }, []);

  if (gone) return null;
  const pct = Math.round(progress);
  return (
    <div className={"loader" + (fading ? " loader--out" : "")} role="status" aria-live="polite">
      <Rocket />
      <div className="loader__bar" aria-hidden="true">
        <div style={{ width: `${pct}%` }} />
      </div>
      <p>Preparing for launch… {pct}%</p>
    </div>
  );
}
