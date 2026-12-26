import Tag from "../Globals/Tag";

/** "No time?" resume shortcut. */
export default function BoredSection({ position = [0, 0, 0] }) {
  return (
    <Tag position={position} factor={5}>
      <div className="bubble">
        <span>You don't have time?</span>
        <a
          className="btn btn--yellow"
          href="https://drive.google.com/file/d/1LJAZ9iIG2jujMWyCnjb2jFcXHnmiVSkB/view?usp=sharing"
          target="_blank"
          rel="noopener noreferrer"
        >
          Get my resume
        </a>
      </div>
    </Tag>
  );
}
