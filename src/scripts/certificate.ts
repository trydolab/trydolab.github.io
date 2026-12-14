// Practice certificate and a level share card. Loaded only when the learner asks.
// Everything is drawn on a canvas in this browser. Nothing is uploaded.
import { jpegToPdf } from '../lib/pdf.mjs';
import { displayDay } from '../lib/dates';
import { certWords, type CertKind } from '../lib/cert-words.mjs';

export type CertInput = {
  name: string;
  shareName?: boolean;
  /** What the certificate attests to. A quiz pass is not a finished lab. */
  kind: CertKind;
  /** The optional bike-shop wording. Never saved. */
  playful?: boolean;
  what: string;
  at: string;
  level?: number;
  levelName?: string;
  /** The lab slug. Two labs can share a level, so files are named after the lab. */
  slug?: string;
  host?: string;
};

export type CertOutput = { png: string; pdf: Blob; card: string; text: string; alt: string; cardAlt: string; file: string; says: string };

const INK = '#12202a';
const YELLOW = '#ffc933';
const PAPER = '#fffbf2';
const TEAL = '#0b6b73';
const COIN: Record<number, string> = { 50: YELLOW, 100: '#2ec4a6', 200: '#ff9f6e', 300: '#8fd3dd' };
const DISPLAY = `'Bricolage Grotesque Variable', 'Atkinson Hyperlegible', system-ui, sans-serif`;
const BODY = `'Atkinson Hyperlegible', system-ui, sans-serif`;

const W = 1600;
const H = 1131;

async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(`800 60px 'Bricolage Grotesque Variable'`),
      document.fonts.load(`400 30px 'Atkinson Hyperlegible'`),
      document.fonts.load(`700 30px 'Atkinson Hyperlegible'`),
    ]);
  } catch {
    /* The system font is fine too. */
  }
}

function fit(c: CanvasRenderingContext2D, text: string, max: number, size: number, weight: number, family = DISPLAY) {
  let s = size;
  do c.font = `${weight} ${s}px ${family}`;
  while (c.measureText(text).width > max && (s -= 2) > 14);
}

function centre(c: CanvasRenderingContext2D, text: string, y: number, max: number, size: number, weight: number, colour: string, family = DISPLAY) {
  c.fillStyle = colour;
  fit(c, text, max, size, weight, family);
  c.textAlign = 'center';
  c.fillText(text, W / 2, y);
  c.textAlign = 'left';
}

function wheel(c: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, alpha: number) {
  c.save();
  c.strokeStyle = colour;
  c.globalAlpha = alpha;
  c.lineWidth = r / 14;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = r / 50;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    c.stroke();
  }
  c.restore();
}

function coin(c: CanvasRenderingContext2D, x: number, y: number, r: number, label: string, fill: string) {
  c.save();
  c.fillStyle = fill;
  c.strokeStyle = INK;
  c.lineWidth = r / 12;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.setLineDash([r / 10, r / 14]);
  c.lineWidth = r / 30;
  c.beginPath();
  c.arc(x, y, r * 0.8, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  fit(c, label, r * 1.3, r * 0.7, 800);
  c.fillText(label, x, y + r * 0.04);
  c.restore();
}

const when = (at: string) => {
  const d = new Date(at);
  return displayDay(Number.isNaN(d.getTime()) ? new Date() : d, { year: true });
};

type Words = ReturnType<typeof certWords>;

function drawCertificate(i: CertInput, name: string, w: Words) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.textBaseline = 'alphabetic';

  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  wheel(c, 150, 150, 230, YELLOW, 0.25);
  wheel(c, W - 120, H - 140, 280, TEAL, 0.1);
  c.strokeStyle = INK;
  c.lineWidth = 12;
  c.strokeRect(36, 36, W - 72, H - 72);
  c.lineWidth = 2;
  c.strokeRect(62, 62, W - 124, H - 124);
  c.fillStyle = COIN[i.level ?? 50] ?? YELLOW;
  c.fillRect(62, 62, W - 124, 22);

  centre(c, 'BRIGHT BIKES LABS', 190, 900, 34, 800, TEAL);
  centre(c, w.title, 300, 1200, 96, 800, INK);
  centre(c, 'This is to say that', 390, 1000, 36, 400, INK, BODY);
  centre(c, name, 500, 1100, 88, 800, INK);
  c.fillStyle = YELLOW;
  c.fillRect(W / 2 - 360, 528, 720, 10);
  centre(c, w.did, 610, 1100, 36, 400, INK, BODY);
  centre(c, i.what, 690, 1200, 60, 800, INK);
  const line = i.level ? `Level ${i.level}: ${i.levelName ?? ''}${i.host ? `  ·  Your host: ${i.host}` : ''}` : 'Practice inbox';
  centre(c, line, 770, 1100, 34, 700, TEAL, BODY);

  coin(c, 250, 900, 100, i.level ? String(i.level) : 'BB', COIN[i.level ?? 50] ?? YELLOW);
  c.fillStyle = INK;
  c.font = `700 34px ${BODY}`;
  c.textAlign = 'right';
  c.fillText(when(i.at), W - 200, 900);
  c.fillRect(W - 560, 920, 360, 3);
  c.font = `400 24px ${BODY}`;
  c.fillText('Date', W - 200, 958);
  c.textAlign = 'left';

  centre(c, 'A practice course with made-up data. It is not an official Microsoft credential.', 1030, 1200, 24, 400, INK, BODY);
  return canvas;
}

function drawCard(i: CertInput, w: Words) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const c = canvas.getContext('2d')!;
  const accent = COIN[i.level ?? 50] ?? YELLOW;
  c.fillStyle = INK;
  c.fillRect(0, 0, 1200, 630);
  wheel(c, 1010, 330, 190, YELLOW, 0.18);
  c.fillStyle = accent;
  c.fillRect(0, 0, 1200, 18);
  coin(c, 1010, 330, 130, i.level ? String(i.level) : 'BB', accent);

  c.textBaseline = 'top';
  c.fillStyle = YELLOW;
  fit(c, 'BRIGHT BIKES LABS', 600, 30, 800);
  c.fillText('BRIGHT BIKES LABS', 72, 64);
  c.fillStyle = '#fff9ec';
  const head = w.head;
  fit(c, head, 700, 40, 600);
  c.fillText(head, 72, 130);
  c.fillStyle = YELLOW;
  const big = i.level ? `Level ${i.level}` : 'The practice inbox';
  fit(c, big, 720, 110, 800);
  c.fillText(big, 72, 180);
  c.fillStyle = accent;
  const sub = i.level ? (i.levelName ?? '') : i.what;
  fit(c, sub, 720, 56, 800);
  c.fillText(sub, 72, 310);
  c.fillStyle = '#fff9ec';
  if (i.level) {
    fit(c, i.what, 720, 30, 500, BODY);
    c.fillText(i.what, 72, 392);
  }
  c.globalAlpha = 0.85;
  fit(c, 'Practice course. Made-up shop, made-up emails.', 900, 24, 500, BODY);
  c.fillText('Practice course. Made-up shop, made-up emails.', 72, 548);
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('No picture'))), type, q));

export async function makeCertificate(i: CertInput): Promise<CertOutput> {
  await fontsReady();
  const first = i.shareName ? i.name.trim().split(/\s+/)[0]?.slice(0, 30) ?? '' : '';
  const what = i.level ? `Level ${i.level}: ${i.levelName}` : i.what;
  const w = certWords({ kind: i.kind, playful: i.playful, first, what: i.what, levelLine: i.level ? what : undefined });
  const name = i.name.trim().slice(0, 60) || w.anon;
  const cert = drawCertificate(i, name, w);
  const card = drawCard(i, w);
  const jpeg = new Uint8Array(await (await toBlob(cert, 'image/jpeg', 0.92)).arrayBuffer());
  const pdf = new Blob([jpegToPdf(jpeg, { width: W, height: H, title: `Bright Bikes Labs ${w.alt.toLowerCase()}: ${i.what}` }) as BlobPart], { type: 'application/pdf' });
  const file = i.slug ? `bright-bikes-labs-${i.slug}` : i.level ? `bright-bikes-labs-level-${i.level}` : 'bright-bikes-labs-practice-inbox';
  return {
    png: cert.toDataURL('image/png'),
    pdf,
    card: card.toDataURL('image/png'),
    file,
    says: { quiz: `It says you passed the practice quiz for ${i.what}. It does not say you did every exercise.`, exercises: `It says you passed the quiz and ticked every exercise in ${i.what}. You ticked them yourself.`, inbox: 'It says you sorted the practice inbox by hand.' }[i.kind],
    alt: `${w.alt} for ${name}. ${name} ${w.did} ${i.what}. ${i.level ? `Level ${i.level}. ` : ''}Dated ${when(i.at)}.`,
    cardAlt: `Share card. ${w.head}: ${what}.`,
    text: [
      w.share,
      i.level ? `The lab was "${i.what}". ${w.means}` : w.means,
      'A person checks every reply before it goes.',
      'Made-up shop, made-up emails.',
    ].join('\n'),
  };
}
