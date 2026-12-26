import Galaxy from "../../ThirdPhase/Galaxy";

/** Event horizon + glowing ring + spiral accretion disc. */
function BlackHole({ position = [0, 0, 0], scale = [1, 1, 1], mobile = false }) {
  return (
    <group scale={scale} position={position}>
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[0.96, 48]} />
        <meshBasicMaterial color="#05010f" />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[0.96, 1.1, 48]} />
        <meshBasicMaterial color="#ffb347" />
      </mesh>
      <Galaxy
        rotation={[0.5 * Math.PI, 0, 0]}
        countp={mobile ? 12000 : 30000}
        radiusp={1}
        branchesp={3}
        spinning={4.62}
        randomnessp={3}
        inColor="#ffffff"
        outColor="#ff5a1f"
        position={[0, 0, -0.1]}
        blackHole
        size={0.02}
        spin={0.12}
      />
    </group>
  );
}

export default BlackHole;
