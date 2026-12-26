import { lazy, Suspense, useEffect, useState } from "react";
import LoadingScreen from "./ui/LoadingScreen";
import Navigation from "./ui/Navigation";
import Hud from "./ui/Hud";
import Hero from "./ui/Hero";
import PhoneControls from "./ui/PhoneControls";

// The whole 3D world (three + rapier + drei) is a separate chunk, so the loading
// screen paints immediately instead of waiting for ~1 MB of JS to parse.
const Experience = lazy(() => import("./Experience/Experience"));

function useMobile() {
  const query = "(max-width: 1024px)";
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMobile(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return mobile;
}

function App() {
  const mobile = useMobile();
  return (
    <>
      <Suspense fallback={null}>
        <Experience mobile={mobile} />
      </Suspense>
      <Hero />
      <Navigation />
      <Hud mobile={mobile} />
      <PhoneControls mobile={mobile} />
      <LoadingScreen />
    </>
  );
}

export default App;
