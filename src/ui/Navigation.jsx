import { flyTo } from "../Experience/Globals/controls";
import { useStore } from "../store";

const SECTIONS = [
  { name: "Home", y: 0, from: -Infinity },
  { name: "Projects", y: 20, from: 12 },
  { name: "Certificates", y: 70, from: 58 },
  { name: "About", y: 110, from: 92 },
  { name: "Contact", y: 170, from: 128 },
];

const activeIndex = (y) => SECTIONS.reduce((acc, s, i) => (y >= s.from ? i : acc), 0);

export default function Navigation() {
  const active = useStore((s) => activeIndex(s.rocketY));
  return (
    <nav className="nav" aria-label="Sections">
      {SECTIONS.map((s, i) => (
        <button
          key={s.name}
          className={"btn nav__btn" + (i === active ? " is-active" : "")}
          onClick={() => flyTo(s.y)}
        >
          {s.name}
        </button>
      ))}
    </nav>
  );
}
