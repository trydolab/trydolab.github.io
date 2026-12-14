// The share card picture. Loaded only when the learner asks for it. Drawn on a canvas, never uploaded.

export type ShareInput = { receipts: string[]; badges: string[]; name?: string };

const INK = '#12202a';
const YELLOW = '#ffc933';
const MINT = '#2ec4a6';
const PAPER = '#fff9ec';

function wheel(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save();
  c.strokeStyle = YELLOW;
  c.globalAlpha = 0.22;
  c.lineWidth = 10;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.stroke();
  }
  c.restore();
}

function fit(c: CanvasRenderingContext2D, text: string, max: number, size: number, weight = 800) {
  const family = getComputedStyle(document.documentElement).getPropertyValue('--bb-font-display') || 'system-ui, sans-serif';
  let s = size;
  do c.font = `${weight} ${s}px ${family}`;
  while (c.measureText(text).width > max && (s -= 2) > 14);
}

export function drawShareCard({ receipts, badges, name }: ShareInput): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const c = canvas.getContext('2d')!;

  c.fillStyle = INK;
  c.fillRect(0, 0, 1200, 630);
  wheel(c, 1040, 470, 170);
  wheel(c, 690, 520, 120);
  c.fillStyle = YELLOW;
  c.fillRect(0, 0, 1200, 18);

  c.fillStyle = YELLOW;
  c.textBaseline = 'top';
  fit(c, 'BRIGHT BIKES LABS', 600, 30, 800);
  c.fillText('BRIGHT BIKES LABS', 72, 64);

  c.fillStyle = PAPER;
  const head = name ? `What ${name} did` : 'What I did';
  fit(c, head, 700, 40, 600);
  c.fillText(head, 72, 124);
  c.fillStyle = MINT;
  const lines = receipts.length ? receipts.slice(0, 3) : ['Just started. First practice coming soon.'];
  lines.forEach((r, n) => {
    fit(c, `✓ ${r}`, 1000, 40, 700);
    c.fillText(`✓ ${r}`, 72, 184 + n * 62);
  });

  let x = 72;
  let y = 400;
  const shown = badges.slice(0, 6);
  for (const b of shown.length ? shown : ['First badge coming soon']) {
    fit(c, b, 460, 26, 700);
    const w = c.measureText(b).width + 40;
    if (x + w > 1128) {
      x = 72;
      y += 58;
    }
    if (y > 480) break;
    c.fillStyle = shown.length ? YELLOW : 'transparent';
    c.strokeStyle = YELLOW;
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(x, y, w, 44, 22);
    c.fill();
    c.stroke();
    c.fillStyle = shown.length ? INK : YELLOW;
    c.fillText(b, x + 20, y + 8);
    x += w + 14;
  }

  c.fillStyle = PAPER;
  c.globalAlpha = 0.85;
  fit(c, 'Practice course. Made-up shop, made-up emails.', 900, 24, 500);
  c.fillText('Practice course. Made-up shop, made-up emails.', 72, 560);
  return canvas.toDataURL('image/png');
}
