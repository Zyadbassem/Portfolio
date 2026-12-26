import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import Skill from "./Skill";
import Tag from "../../Globals/Tag";
import { Outline, gradientMap } from "../../Globals/toon";
import { makeSpring, stepSpring } from "../../Globals/motion";
import { getPlanetTexture } from "../../Globals/planetTextures";
import { asset } from "../../Globals/palette";

function Project({
  projectName = "",
  projectDescription = "",
  projectImage = "",
  skills = [],
  planet = "moon",
  radius = 1.5,
  position = [0, 0, 0],
  projectLink = "",
}) {
  const texture = getPlanetTexture(planet);
  const planetRef = useRef();
  const scale = useRef(makeSpring(1));
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, dt) => {
    const m = planetRef.current;
    m.rotation.y += dt * (hovered ? 0.9 : 0.12);
    // squash & stretch: pop up on hover, wobble back down
    const s = stepSpring(scale.current, hovered ? 1.14 : 1, dt, 190, 9);
    const wob = 1 + (s - 1) * -0.35;
    m.scale.set(s, s * wob + Math.sin(clock.elapsedTime * 1.4) * 0.012, s);
  });

  const open = () => {
    if (projectLink) window.open(projectLink, "_blank", "noopener,noreferrer");
  };
  const CardTag = projectLink ? "a" : "div";
  const cardProps = projectLink
    ? { href: projectLink, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <group position={position}>
      <Tag position={[0, 3.4, 0]} factor={10}>
        <CardTag className="card" {...cardProps}>
          <div className="card__head">
            <img src={asset(`project_assets/${projectImage}`)} alt="" loading="lazy" decoding="async" />
            <h3>{projectName}</h3>
          </div>
          <p>{projectDescription}</p>
        </CardTag>
      </Tag>
      <mesh
        ref={planetRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "";
        }}
        onClick={open}
      >
        <sphereGeometry args={[radius, 36, 24]} />
        <meshToonMaterial map={texture} gradientMap={gradientMap} />
        <Outline />
      </mesh>
      {skills.map((s, i) => (
        <Skill key={i} {...s} />
      ))}
    </group>
  );
}

export default Project;
