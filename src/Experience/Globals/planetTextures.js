import * as THREE from "three";

/**
 * Hand-drawn cartoon planet skins, painted once on a canvas (no photo textures).
 * Flat colours + simple shapes so they match the toon-shaded, outlined world.
 */
const W = 1024;
const H = 512;

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// draw a shape at x and x±W so nothing is cut at the texture seam
function wrapped(ctx, x, fn) {
  fn(x);
  if (x < 140) fn(x + W);
  if (x > W - 140) fn(x - W);
}
const disc = (ctx, x, y, r, fill, sy = 1) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * sy, 0, 0, Math.PI * 2);
  ctx.fill();
};

function crater(ctx, x, y, r, base, rim, shine) {
  wrapped(ctx, x, (px) => {
    disc(ctx, px, y, r, rim);
    disc(ctx, px, y + r * 0.08, r * 0.86, base);
    disc(ctx, px - r * 0.28, y - r * 0.3, r * 0.3, shine);
  });
}

const painters = {
  moon(ctx) {
    const r = rng(7);
    ctx.fillStyle = "#e4dff7";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) {
      wrapped(ctx, r() * W, (x) => disc(ctx, x, 80 + r() * 350, 60 + r() * 80, "#cfc8ee", 0.6));
    }
    for (let i = 0; i < 34; i++) {
      crater(ctx, r() * W, 40 + r() * 430, 14 + r() * 38, "#bdb4e4", "#a79ed6", "#f4f1ff");
    }
  },
  mars(ctx) {
    const r = rng(21);
    ctx.fillStyle = "#ff8f5e";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) {
      wrapped(ctx, r() * W, (x) => disc(ctx, x, 90 + r() * 330, 50 + r() * 90, "#ec6d41", 0.55));
    }
    for (let i = 0; i < 24; i++) {
      crater(ctx, r() * W, 70 + r() * 370, 12 + r() * 32, "#d4553a", "#ff6c47", "#ffa27f");
    }
    // polar caps
    ctx.fillStyle = "#fff6e5";
    ctx.beginPath();
    ctx.ellipse(W / 2, -20, W * 0.7, 62, 0, 0, Math.PI * 2);
    ctx.ellipse(W / 2, H + 20, W * 0.7, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  jupiter(ctx) {
    const bands = ["#ffe6b8", "#f6a55f", "#fff1d6", "#dc7d42", "#ffd08e", "#f59b6a", "#fff1d6", "#cf6f3f"];
    const bh = H / bands.length;
    ctx.fillStyle = bands[0];
    ctx.fillRect(0, 0, W, H);
    bands.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        ctx.lineTo(x, i * bh + Math.sin((x / W) * Math.PI * 2 * (2 + (i % 3)) + i) * 9);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    });
    // the Great Red Spot
    wrapped(ctx, 640, (x) => {
      disc(ctx, x, 330, 92, "#fff1d6", 0.5);
      disc(ctx, x, 330, 78, "#ff6a5a", 0.5);
      disc(ctx, x - 12, 322, 38, "#ff8f7a", 0.45);
    });
    const r = rng(3);
    for (let i = 0; i < 9; i++) wrapped(ctx, r() * W, (x) => disc(ctx, x, 60 + r() * 400, 14 + r() * 16, "#fff6e5", 0.5));
  },
  uranus(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#9ff0ec");
    g.addColorStop(0.5, "#7fe3e6");
    g.addColorStop(1, "#6ccfe0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#d4fffb";
    ctx.lineCap = "round";
    const r = rng(11);
    for (let i = 0; i < 9; i++) {
      ctx.lineWidth = 6 + r() * 12;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      const y = 50 + i * 48;
      ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 16) ctx.lineTo(x, y + Math.sin((x / W) * Math.PI * 4 + i * 1.3) * 12);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 8; i++) wrapped(ctx, r() * W, (x) => disc(ctx, x, 60 + r() * 390, 10 + r() * 14, "#eafffd", 0.6));
  },
};

const cache = new Map();
export function getPlanetTexture(name) {
  if (cache.has(name)) return cache.get(name);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  painters[name](canvas.getContext("2d"));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  cache.set(name, tex);
  return tex;
}
