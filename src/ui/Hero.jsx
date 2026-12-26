import { useStore } from "../store";

const NAME = "Zeiad Salmoun";

/** Welcome title: shows on the launch pad, floats away as the rocket climbs. */
export default function Hero() {
  const show = useStore((s) => s.ready && s.rocketY < 5);
  return (
    <header className={"hero" + (show ? " is-in" : "")}>
      <h1 aria-label={NAME}>
        {[...NAME].map((ch, i) => (
          <span key={i} aria-hidden="true" style={{ "--i": i }}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </h1>
      <p className="hero__role">
        <i>✦</i>Data Scientist &amp; ML Engineer<i>✦</i>
      </p>
    </header>
  );
}
