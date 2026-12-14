// Writes a sidecar for each real capture: where the burned-in outlines are, in percent of the picture.
// Run 4's capture tool (scripts/lib/real-capture.mjs on that branch) burns a 4 px #E8590C outline with a
// white halo into the picture, and a numbered #E8590C disc at the top-left corner when a picture has
// more than one outline. This script finds them again from the pixels, so the sidecar matches the file.
//
// Usage: node scripts/detect-highlights.mjs public/screenshots/level-50-see-it --captured 2026-12-13 [--only stem,stem]
// Writes <stem>.json (sidecarSchema in src/lib/lab-schema.mjs) next to each <stem>.light.webp and
// <stem>.dark.webp pair. Reads pixels only. A pair whose outlines it cannot read gets no sidecar.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ORANGE = { r: 0xe8, g: 0x59, b: 0x0c };
const isOrange = (r, g, b) => Math.abs(r - ORANGE.r) < 45 && Math.abs(g - ORANGE.g) < 50 && Math.abs(b - ORANGE.b) < 55 && r > 170 && r - b > 120;
const isWhite = (r, g, b) => r > 200 && g > 200 && b > 200;

/** Connected parts of a mask (8-neighbour). Returns bounding boxes and pixel counts. */
function components(mask, w, h) {
  const seen = new Uint8Array(w * h);
  const out = [];
  const stack = [];
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || seen[i]) continue;
    let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
    seen[i] = 1;
    stack.push(i);
    while (stack.length) {
      const p = stack.pop();
      const x = p % w, y = (p - x) / w;
      n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx;
        if (mask[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
      }
    }
    out.push({ x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, n });
  }
  return out;
}

/** Keeps a pixel only when the whole k x k square around it is set. Thin outlines vanish; discs stay. */
function erode(mask, w, h, k) {
  const r = Math.floor(k / 2);
  const out = new Uint8Array(w * h);
  for (let y = r; y < h - r; y++) for (let x = r; x < w - r; x++) {
    let all = 1;
    for (let dy = -r; dy <= r && all; dy++) for (let dx = -r; dx <= r; dx++) if (!mask[(y + dy) * w + x + dx]) { all = 0; break; }
    out[y * w + x] = all;
  }
  return out;
}

/** White digit pixels inside a disc, as a small grid, for template matching. */
function digitGrid(px, w, h, cx, cy, size = 24) {
  const grid = new Uint8Array(size * size);
  const half = size / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sx = Math.round(cx - half + x), sy = Math.round(cy - half + y);
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
    if ((x - half) ** 2 + (y - half) ** 2 > 10.5 ** 2) continue;
    const i = (sy * w + sx) * 3;
    grid[y * size + x] = isWhite(px[i], px[i + 1], px[i + 2]) ? 1 : 0;
  }
  return grid;
}

const templates = new Map();
/** The same disc and digit the capture tool draws, rendered here, so the number is read, not guessed. */
async function template(n) {
  if (templates.has(n)) return templates.get(n);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#fff"/><circle cx="20" cy="20" r="14" fill="#E8590C" stroke="#FFFFFF" stroke-width="3"/><text x="20" y="26" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="700" fill="#FFFFFF" text-anchor="middle">${n}</text></svg>`;
  const { data } = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const grid = digitGrid(data, 40, 40, 20, 20);
  templates.set(n, grid);
  return grid;
}

async function readDigit(px, w, h, cx, cy) {
  let best = { n: 0, score: -1 };
  // The disc centre can be off by a pixel after compression, so try small shifts.
  for (let n = 1; n <= 9; n++) {
    const t = await template(n);
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
      const g = digitGrid(px, w, h, cx + ox, cy + oy);
      let both = 0, any = 0;
      for (let i = 0; i < g.length; i++) { both += g[i] & t[i]; any += g[i] | t[i]; }
      const score = any ? both / any : 0;
      if (score > best.score) best = { n, score };
    }
  }
  return best;
}

const pct = (v, of) => Math.round((v / of) * 10000) / 100;
/** Share of the smaller box that the two boxes have in common. */
const overlap = (a, b) => {
  const w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? (w * h) / Math.min(a.width * a.height, b.width * b.height) : 0;
};

/** Outlines, numbers and black redaction boxes in one picture. */
export async function detect(file) {
  const { data: px, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const mask = new Uint8Array(w * h);
  const black = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < w * h; i++, p += 3) {
    mask[i] = isOrange(px[p], px[p + 1], px[p + 2]) ? 1 : 0;
    black[i] = px[p] < 6 && px[p + 1] < 6 && px[p + 2] < 6 ? 1 : 0;
  }
  // Discs: the only orange areas thick enough to survive a 5 x 5 erosion (the outline is 4 px).
  const discs = components(erode(mask, w, h, 5), w, h).filter((c) => c.width >= 3 && c.height >= 3 && c.width <= 34 && c.height <= 34);
  // A digit can split one eroded disc into pieces. Join pieces that are close, by their bounding box,
  // and take the box centre. (An orange-pixel centroid drifts when an outline runs through the disc.)
  const merged = [];
  for (const d of discs) {
    const near = merged.find((m) => Math.hypot(m.x + m.width / 2 - (d.x + d.width / 2), m.y + m.height / 2 - (d.y + d.height / 2)) < 16);
    if (near) {
      const x1 = Math.max(near.x + near.width, d.x + d.width), y1 = Math.max(near.y + near.height, d.y + d.height);
      near.x = Math.min(near.x, d.x); near.y = Math.min(near.y, d.y); near.width = x1 - near.x; near.height = y1 - near.y;
    } else merged.push({ ...d });
  }
  for (const d of merged) { d.cx = d.x + d.width / 2; d.cy = d.y + d.height / 2; }
  // Wipe each disc so only the outline rings are left.
  for (const d of merged) {
    for (let y = Math.max(0, Math.floor(d.cy - 19)); y < Math.min(h, d.cy + 19); y++) for (let x = Math.max(0, Math.floor(d.cx - 19)); x < Math.min(w, d.cx + 19); x++) {
      if (Math.hypot(x - d.cx, y - d.cy) <= 18) mask[y * w + x] = 0;
    }
  }
  // Wiping two discs can cut one outline into two L-shaped pieces. Pieces that overlap are one outline.
  const pieces = components(mask, w, h).filter((c) => c.width >= 12 && c.height >= 12 && c.n < 0.6 * c.width * c.height);
  const rings = [];
  for (const p of pieces.sort((a, b) => b.width * b.height - a.width * a.height)) {
    const host = rings.find((r) => overlap(r, p) > 0.5);
    if (host) { const x1 = Math.max(host.x + host.width, p.x + p.width), y1 = Math.max(host.y + host.height, p.y + p.height); host.x = Math.min(host.x, p.x); host.y = Math.min(host.y, p.y); host.width = x1 - host.x; host.height = y1 - host.y; host.n += p.n; }
    else rings.push({ ...p });
  }
  rings.splice(0, rings.length, ...rings.filter((r) => r.width >= 20 && r.height >= 16 && r.n > (r.width + r.height) * 1.2));
  for (const d of merged) Object.assign(d, await readDigit(px, w, h, d.cx, d.cy));
  // Each disc sits on its outline's top-left corner. One outline has no disc and is number 1.
  const boxes = rings
    .map((r) => {
      const disc = merged.length ? merged.reduce((a, b) => (Math.hypot(a.cx - r.x, a.cy - r.y) <= Math.hypot(b.cx - r.x, b.cy - r.y) ? a : b)) : undefined;
      const n = rings.length === 1 && !merged.length ? 1 : disc && Math.hypot(disc.cx - r.x, disc.cy - r.y) < 30 ? disc.n : 0;
      return { n, digit_score: disc ? Math.round(disc.score * 100) / 100 : null, px: { x: r.x, y: r.y, width: r.width, height: r.height }, box: { x: pct(r.x, w), y: pct(r.y, h), width: pct(r.width, w), height: pct(r.height, h) } };
    })
    .sort((a, b) => a.n - b.n);
  const redactions = components(black, w, h).filter((c) => c.width >= 12 && c.height >= 8 && c.n > 0.95 * c.width * c.height).length;
  return { width: w, height: h, boxes, redactions };
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x.n === b[i].n && ['x', 'y', 'width', 'height'].every((k) => Math.abs(x.box[k] - b[i].box[k]) <= 1));

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error('Give the folder, like public/screenshots/level-50-see-it');
  const at = process.argv.indexOf('--captured');
  const captured = at > 0 ? process.argv[at + 1] : undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(captured ?? '')) throw new Error('Give the capture day: --captured 2026-12-13');
  // Only pictures with a burned outline. A site picture (overlay) gets its sidecar from capture-site-shots.mjs.
  const only = process.argv.indexOf('--only');
  const wanted = only > 0 ? process.argv[only + 1].split(',') : null;
  const stems = [...new Set(readdirSync(dir).filter((f) => /\.(light|dark)\.webp$/.test(f)).map((f) => f.replace(/\.(light|dark)\.webp$/, '')))]
    .filter((s) => !wanted || wanted.includes(s))
    .sort();
  let failed = 0;
  for (const stem of stems) {
    const themes = {};
    for (const theme of ['light', 'dark']) themes[theme] = await detect(join(dir, `${stem}.${theme}.webp`));
    const problems = [];
    if (!themes.light.boxes.length) problems.push('no outline found');
    if (themes.light.boxes.some((b) => !b.n)) problems.push('an outline has no readable number');
    if (!same(themes.light.boxes, themes.dark.boxes)) problems.push('light and dark outlines differ by more than 1 percent');
    // The shape is sidecarSchema in src/lib/lab-schema.mjs: the day, then per theme the redaction boxes
    // painted after capture and each outline in percent of that picture.
    const sidecar = {
      captured_at: captured,
      themes: Object.fromEntries(Object.entries(themes).map(([t, v]) => [t, {
        redactions: v.redactions,
        boxes: v.boxes.map(({ n, box }) => ({ n, x: box.x, y: box.y, w: box.width, h: box.height })),
      }])),
    };
    if (problems.length) failed++;
    else writeFileSync(join(dir, `${stem}.json`), `${JSON.stringify(sidecar, null, 2)}\n`);
    console.log(`${stem}: ${sidecar.themes.light.boxes.map((b) => `${b.n}@${b.x},${b.y} ${b.w}x${b.h}`).join('; ')}; redactions ${themes.light.redactions}/${themes.dark.redactions}${problems.length ? `; NOT WRITTEN: ${problems.join(', ')}` : ''}`);
  }
  if (failed) process.exitCode = 1;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/detect-highlights.mjs')) await main();
