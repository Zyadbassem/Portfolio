import { useCallback, useRef } from "react";
import Bullets from "./Bullets";
import SpaceShip from "./SpaceShip.jsx";

function SpaceShipsScene({ mobile = false }) {
  const api = useRef(null);
  const group = useRef();
  const fire = useCallback((...args) => api.current?.fire(...args), []);
  const x = (desktop, phone) => (mobile ? phone : desktop);

  return (
    <group ref={group}>
      <SpaceShip
        speed={0.8}
        fire={fire}
        position={[x(-7, -4), 0, 0]}
        rotation={[0, 0.5 * Math.PI, 0]}
        pointA={{ x: x(-7, -4), y: 0, z: 0 }}
        pointB={{ x: x(-5, -3), y: 4, z: 0 }}
        pointC={{ x: x(-9, -6), y: 2, z: 0 }}
        modelNum={0}
        skillsAndColors={[
          { skill: "React", color: "#58caf1" },
          { skill: "Express", color: "#f2d01b" },
          { skill: "Three js", color: "#ffffff" },
        ]}
      />
      <SpaceShip
        speed={1}
        fire={fire}
        position={[x(7, 4), 1, 0]}
        pointA={{ x: x(7, 4), y: 1, z: 0 }}
        pointB={{ x: x(5, 3), y: 5.5, z: 0 }}
        pointC={{ x: x(9, 6), y: 3.5, z: 0 }}
        modelNum={1}
        skillsAndColors={[
          { skill: "CS50", color: "#ff6b81" },
          { skill: "BS in IT", color: "#6aa8ff" },
          { skill: "Three.js journey", color: "#b69cff" },
        ]}
      />
      <Bullets api={api} groupRef={group} />
    </group>
  );
}

export default SpaceShipsScene;
