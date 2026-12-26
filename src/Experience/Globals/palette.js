// One place for the cartoon palette so the 3D scene and the DOM UI match.
export const INK = "#1d1a4a"; // outlines + text
export const CREAM = "#fff6e5";
export const PINK = "#ff8fc8";
export const YELLOW = "#ffd23f";
export const MINT = "#5fe3b0";
export const SKY = "#5cc8ff";
export const VIOLET = "#8a6bff";
export const CORAL = "#ff7a6b";
export const ORANGE = "#ff9f43";

/** Prefix a public/ path so it works whatever `base` vite is deployed under. */
export const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\.?\//, "");
