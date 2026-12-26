import Station from "./Station";
import Fence from "./Fence";
import Building from "./Building";
import Grass from "./Grass";
import BoredSection from "./BoredSection";
import Scenery from "./Scenery";
import { CuboidCollider, RigidBody } from "@react-three/rapier";

function Earth({ mobile = false }) {
  return (
    <>
      <Scenery />
      <Fence />
      <Building position={[1.5, -0.1, -1]} />
      {/* the building's collider reaches forward into the rocket's flight plane */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.86, 0.55, 1.1]} position={[1.5, 0.45, -0.7]} />
      </RigidBody>
      <Station />
      <BoredSection position={mobile ? [0, 1.2, 0] : [2.6, 1.6, 0]} />
      <Grass mobile={mobile} />
    </>
  );
}

export default Earth;
