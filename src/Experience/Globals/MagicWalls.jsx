import { CuboidCollider, RigidBody } from "@react-three/rapier";

/** Invisible walls keeping the rocket in the corridor. */
function MagicWalls() {
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1, 100, 1]} position={[-5, 100, 0]} />
      <CuboidCollider args={[1, 100, 1]} position={[5, 100, 0]} />
      <CuboidCollider args={[5, 1, 1]} position={[0, 201, 0]} />
    </RigidBody>
  );
}

export default MagicWalls;
