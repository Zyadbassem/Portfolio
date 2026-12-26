import Tag from "../Globals/Tag";

function Contact({ position = [0, 0, 0] }) {
  return (
    <Tag position={position} factor={10}>
      <div className="card card--contact">
        <h3>Say hi 👋</h3>
        <a className="btn btn--pink" href="mailto:zyadbassem9090@gmail.com">
          ✉ zyadbassem9090@gmail.com
        </a>
        <a
          className="btn btn--sky"
          href="https://linkedin.com/in/zeiad-salmoun-3774992a2"
          target="_blank"
          rel="noopener noreferrer"
        >
          in LinkedIn · Zeiad Salmoun
        </a>
      </div>
    </Tag>
  );
}

export default Contact;
