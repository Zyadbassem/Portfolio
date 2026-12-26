import Satellites from "./Satellites";
import Project from "./Project/Project.jsx";

// Orbit ring shared by every project: each logo starts 1.5 rad after the previous one
const ring = (logos) => logos.map((logo, i) => ({ logo, radius: 2, offset: i * 1.5 }));

const PROJECTS = [
  {
    projectName: "Solar System",
    projectDescription:
      "First project I made using three js library. Simple but cool.  learnt three js basics with this project. Planets movement is based on realistic movements (closer to the sun moves faster)",
    projectImage: "solarSystem.webp",
    projectLink: "https://solarsysytembyzyad.vercel.app/",
    planet: "moon",
    skills: ring(["csslogo", "jslogo", "threelogo", "htmllogo"]),
  },
  {
    projectName: "Porsche 911",
    projectDescription:
      "A scroll based animation page that can be used to show off fancy products like the Porsche 911 car. This app helped me improve my maths skills so I could make the animation as smooth as possible.",
    projectImage: "porsche911photoweb.webp",
    projectLink: "https://porsche911byzyad.vercel.app/",
    planet: "mars",
    skills: ring(["csslogo", "jslogo", "threelogo", "htmllogo"]),
  },
  {
    projectName: "Where to watch this",
    projectDescription:
      "Where to watch this is an app where the user enters a tv show / movie title and it shows them the streaming services that has this title. simple but useful and I used watch mode api for this app",
    projectImage: "wheretowatchthisapp.webp",
    projectLink: "https://wheretowatchthis.vercel.app/",
    planet: "jupiter",
    skills: ring(["csslogo", "reactlogo", "expressjslogo", "htmllogo"]),
  },
  {
    projectName: "Book Buddy",
    projectDescription:
      "I read books frequently, and sometimes I come across words I don’t understand. Even if I check the dictionary, it’s only a matter of time before I forget their meanings again. Book-Buddy saves the definitions for you and classifies them by book, allowing you to review the words whenever you want.",
    projectImage: "book-buddy.webp",
    projectLink: "https://book-buddy-lovat.vercel.app/",
    planet: "uranus",
    skills: ring(["csslogo", "reactlogo", "threelogo", "expressjslogo"]),
  },
];

function FirstPhase({ position = [0, 0, 0], mobile = false }) {
  return (
    <group position={position}>
      <Satellites />
      {PROJECTS.map((p, i) => (
        <Project
          key={p.projectName}
          position={[mobile ? 0 : i % 2 ? 5 : -5, i * 8, -10]}
          radius={1.5}
          {...p}
        />
      ))}
    </group>
  );
}

export default FirstPhase;
