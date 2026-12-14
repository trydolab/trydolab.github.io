// The Monday Inbox result card. Loaded only when asked for. Drawn on a canvas in this browser, never uploaded.
const INK = '#12202a';
const YELLOW = '#ffc933';
const MINT = '#2ec4a6';
const PAPER = '#fff9ec';

export type MondayCard = {
  title: string;
  week: string;
  score: number;
  total: number;
  weeks: number;
  practice: boolean;
  name?: string;
  /** The lead: one call the learner made, and the reason it was right. */
  call: { label: string; decision: string; why: string };
};

function font(c: CanvasRenderingContext2D, text: string, max: number, size: number, weight = 800) {
  const family = getComputedStyle(document.documentElement).getPropertyValue('--bb-font-display') || 'system-ui, sans-serif';
  let s = size;
  do c.font = `${weight} ${s}px ${family}`;
  while (c.measureText(text).width > max && (s -= 2) > 14);
}

/** Wrap text into at most `lines` lines, shrinking the font until it fits. Returns the y below the last line. */
function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, lines: number, weight = 800) {
  const family = getComputedStyle(document.documentElement).getPropertyValue('--bb-font-display') || 'system-ui, sans-serif';
  let s = size;
  let out: string[] = [];
  for (; s > 16; s -= 2) {
    c.font = `${weight} ${s}px ${family}`;
    out = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (c.measureText(next).width > max && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    if (line) out.push(line);
    if (out.length <= lines) break;
  }
  out.forEach((l, i) => c.fillText(l, x, y + i * s * 1.2));
  return y + out.length * s * 1.2;
}

/** The words on the card, in the order they are drawn. The alt text uses the same order. */
export function cardWords({ title, week, score, total, weeks, practice, name, call }: MondayCard) {
  const rhythm = practice ? 'Practice does not change my Monday rhythm' : weeks > 1 ? `${weeks}-week Monday rhythm` : 'First week of my Monday rhythm';
  return {
    top: 'MONDAY INBOX  ·  PRACTICE',
    week: `${week}  ·  ${title}`,
    label: call.label,
    decision: call.decision,
    why: call.why ? `Why: ${call.why}` : '',
    small: `${name ? `${name} played. ` : ''}${score} of ${total} right. ${rhythm}.`,
    foot: 'Bright Bikes practice course. Made-up shop, made-up emails.',
  };
}

export function drawMondayCard(card: MondayCard): string {
  const w = cardWords(card);
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const c = canvas.getContext('2d')!;
  c.fillStyle = INK;
  c.fillRect(0, 0, 1200, 630);
  c.fillStyle = YELLOW;
  c.fillRect(0, 0, 1200, 18);
  c.textBaseline = 'top';

  c.fillStyle = YELLOW;
  font(c, w.top, 1000, 30);
  c.fillText(w.top, 72, 56);
  c.fillStyle = PAPER;
  font(c, w.week, 1056, 26, 600);
  c.fillText(w.week, 72, 100);

  // The reason leads. The score is small, near the bottom.
  font(c, w.label, 1000, 30, 600);
  c.fillText(w.label, 72, 166);
  c.fillStyle = YELLOW;
  const after = wrap(c, w.decision, 72, 210, 1056, 52, 2);
  c.fillStyle = PAPER;
  if (w.why) wrap(c, w.why, 72, after + 18, 1056, 34, 3, 600);

  c.fillStyle = MINT;
  font(c, w.small, 1056, 26, 700);
  c.fillText(w.small, 72, 516);
  c.fillStyle = PAPER;
  c.globalAlpha = 0.85;
  font(c, w.foot, 1000, 22, 500);
  c.fillText(w.foot, 72, 566);
  return canvas.toDataURL('image/png');
}

