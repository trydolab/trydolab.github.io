// Read the real width and height of a PNG, WebP or SVG file, so pictures reserve the right space.
import { readFileSync } from 'node:fs';

/** @param {Buffer} b @returns {{ width: number, height: number } | null} */
export function sizeOf(b) {
  if (b.length > 24 && b.toString('ascii', 1, 4) === 'PNG') {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (kind === 'VP8X') return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
    return null;
  }
  const text = b.toString('utf8', 0, Math.min(b.length, 2048));
  const svg = text.match(/<svg\b[^>]*>/i)?.[0];
  if (!svg) return null;
  const num = (name) => {
    const v = svg.match(new RegExp(`\\s${name}="([\\d.]+)(px)?"`))?.[1];
    return v ? Math.round(Number(v)) : 0;
  };
  const width = num('width');
  const height = num('height');
  if (width && height) return { width, height };
  const box = svg.match(/viewBox="[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/);
  return box ? { width: Math.round(Number(box[1])), height: Math.round(Number(box[2])) } : null;
}

/** @param {string} file @param {{ width: number, height: number }} fallback */
export function sizeOfFile(file, fallback) {
  try {
    return sizeOf(readFileSync(file)) ?? fallback;
  } catch {
    return fallback;
  }
}
