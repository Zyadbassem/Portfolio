import * as THREE from "three";
import { INK } from "./palette";

const cache = new Map();

/** Rounded "sticker" label drawn once into a canvas texture (used by the laser bolts). */
export function getLabelTexture(text, color = "#ffffff") {
  const key = text + color;
  if (cache.has(key)) return cache.get(key);

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const draw = () => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '600 64px "Fredoka Variable", "Fredoka", system-ui, sans-serif';
    const w = Math.min(ctx.measureText(text).width + 70, 500);
    const x = (canvas.width - w) / 2;
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, 22, w, 116, 58);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, 82, 450);
    tex.needsUpdate = true;
  };
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  draw();
  // redraw once the web font is really there (first call may use the fallback)
  document.fonts?.load('600 64px "Fredoka Variable"').then(draw).catch(() => {});
  cache.set(key, { tex, aspect: canvas.width / canvas.height });
  return cache.get(key);
}
