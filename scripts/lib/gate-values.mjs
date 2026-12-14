// Reads "Label: value" records for the release gate, and refuses placeholders.
// A record only counts on its own line, outside HTML comments and code blocks.
// Markdown marks (bold, code) are ignored, so "**Approval reference:** TBD" is still TBD.

const PLACEHOLDER = /^(tbd|tbc|tba|to[\s-]*(confirm|verify|do|decide|be\s+(confirmed|decided|done))|todo|none|nil|n\/?a|pending|unknown|later|placeholder|not\s+yet|x{2,}|\?+|-+|\.+|…)(?![a-z0-9])/i;

/** True when a recorded value is a real answer, not a placeholder. */
export function isRealValue(value) {
  const v = String(value ?? '').replace(/\*\*|__|`/g, '').replace(/^[\s"'([{<>*_]+/, '').trim();
  return /[a-z0-9]/i.test(v) && !PLACEHOLDER.test(v);
}

const isRealDate = (d) => {
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
};

/**
 * True when the text has at least one real record for the label.
 * label: plain words, for example "Approval reference".
 * dated: the label must carry a real date, for example "Trademark check (2026-01-31): Clear".
 */
export function hasRecord(text, label, { dated = false } = {}) {
  const noComments = String(text ?? '').replace(/<!--[\s\S]*?(-->|$)/g, '');
  const words = label.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
  const re = new RegExp(`^\\s*(?:[-*+]\\s+|>\\s*)*${words}${dated ? '\\s*\\(([^)]*)\\)' : ''}\\s*:\\s*(.*)$`, 'i');
  let fence = '';
  return noComments.split(/\r?\n/).some((line) => {
    const f = /^\s*(`{3,}|~{3,})/.exec(line);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = '';
      return false;
    }
    if (fence) return false;
    const m = re.exec(line.replace(/\*\*|__|`/g, ''));
    if (!m) return false;
    if (dated && !isRealDate(m[1].trim())) return false;
    return isRealValue(dated ? m[2] : m[1]);
  });
}
