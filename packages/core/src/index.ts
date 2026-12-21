export * from "./types";
export { validateIcon, parseIcon, IconError } from "./validate";
export { frameGrid, gridRows, withoutFace, translateGrid, findShift } from "./grid";
export { mergeRects, rectsToPath, pathToRects } from "./rects";
export { buildCss, playClass } from "./css";
export { compileIcon, bodyKey, faceKey } from "./compile";
export { toSvg, layerToSvg, type SvgOptions } from "./svg";

/** "arrow-left" -> "ArrowLeft" */
export const pascal = (name: string) => name.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join("");
