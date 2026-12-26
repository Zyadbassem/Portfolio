# Zeiad Salmoun – 3D portfolio

**Zeiad Salmoun – Data Scientist & ML Engineer.** Fly a cartoon rocket up through projects, skills/certificates, about, a black hole and contact.
React Three Fiber + Rapier, built with Vite.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # -> dist/
npm run preview
```

**Deploy:** push to GitHub and import in Vercel – it auto-detects Vite (build `npm run build`, output `dist`).
Nothing is loaded from a CDN any more (fonts, icons, textures are all bundled), so no extra config is needed.

## Controls
`↑ ← → ↓` / `W A S D` fly · `H` toggles black-hole gravity · nav buttons autopilot to a section · 🔊 toggles sound.
On screens ≤ 1024 px an on-screen d-pad appears.

## How it's organised
```
src/
  store.js                  tiny zustand store (altitude, gravity, mute)
  ui/                       DOM overlay: loader, nav, HUD, mobile d-pad
  Experience/
    Experience.jsx          <Canvas>, adaptive resolution, phase gating
    Globals/
      toon.jsx              toon gradient, ink outlines, toonify(glb)  ← the "animation look"
      palette.js            colours shared by 3D + CSS
      SpaceRocket.jsx       flight model (same constants as before) + squash & stretch
      PhaseGate.jsx         mounts a section only while the rocket is near it
      Instances.jsx         outlined instanced shapes (fence, tower)
      audio.js              lazy audio + shared listener
      controls.js           keyboard / d-pad / autopilot input (plain object, no React state)
    Background/             sky shader, clouds
    Earth/ FirstPhase/ SecondPhase/ ThirdPhase/ FourthPhase/   the sections
```

## Tuning cheatsheet
* **Look:** colours in `Globals/palette.js` and `Background/sky.frag.glsl`; outline thickness `updateOutlineViewport(..., pixels)` in `Globals/toon.jsx`; shading steps `gradientMap` in the same file.
* **Welcome title:** `src/ui/Hero.jsx` (name + role) and its styles at the bottom of `src/index.css`.
* **Content:** projects in `FirstPhase/FirstPhase.jsx`, certificates/skills in `SecondPhase/Battle/SpaceShipsScene.jsx`, contact in `FourthPhase/Contact.jsx`, resume link in `Earth/BoredSection.jsx`.
* **Performance knobs:** particle counts (`countp`) in `ThirdPhase.jsx` / `BlackHole.jsx`, grass `count` in `Earth/Grass.jsx`, star count in `Globals/Stars.jsx`, phase ranges (`min`/`max`) in `Experience.jsx`.
* **Art:** the rocket (`Globals/CartoonRocket.jsx`), hangar (`Earth/Building.jsx`) and planet skins (`Globals/planetTextures.js`) are procedural – edit colours/shapes in code, no image files needed. The remaining GLB models (ships, alien, satellites, station, meteorite) were re-compressed with gltf-transform (meshopt + WebP textures). If you replace a model, run it through `npx gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024`.
