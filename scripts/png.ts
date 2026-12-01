import { crc32, deflateSync } from "node:zlib";

/** Minimal RGBA PNG encoder (no dependencies). `px` is width*height*4 bytes. */
export function encodePng(width: number, height: number, px: Uint8Array): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

export const hexRgb = (hex: string): [number, number, number] => {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

/** A simple RGBA canvas for drawing scaled pixel grids. */
export class Canvas {
  readonly px: Uint8Array;
  constructor(
    readonly width: number,
    readonly height: number,
    bg: [number, number, number, number] = [0, 0, 0, 0],
  ) {
    this.px = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height; i++) this.px.set(bg, i * 4);
  }
  rect(x: number, y: number, w: number, h: number, [r, g, b]: [number, number, number], a = 255) {
    for (let j = Math.max(0, y); j < Math.min(this.height, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.width, x + w); i++) {
        const o = (j * this.width + i) * 4;
        const t = a / 255;
        this.px[o] = Math.round(this.px[o]! * (1 - t) + r * t);
        this.px[o + 1] = Math.round(this.px[o + 1]! * (1 - t) + g * t);
        this.px[o + 2] = Math.round(this.px[o + 2]! * (1 - t) + b * t);
        this.px[o + 3] = Math.max(this.px[o + 3]!, a);
      }
  }
  png() {
    return encodePng(this.width, this.height, this.px);
  }
}
