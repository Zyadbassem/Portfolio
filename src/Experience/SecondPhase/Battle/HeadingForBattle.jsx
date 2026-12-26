import Tag from "../../Globals/Tag";

function HeadingForBattle({ mobile = false }) {
  return (
    <group>
      <Tag position={[mobile ? -4 : -7, 7, 0]} factor={16}>
        <h2 className="divider">Skills</h2>
      </Tag>
      <Tag position={[mobile ? 4 : 7, 7, 0]} factor={16}>
        <h2 className="divider">Certificates</h2>
      </Tag>
    </group>
  );
}

export default HeadingForBattle;
