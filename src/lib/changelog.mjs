// Turn CHANGELOG.md into plain data for the changelog page.
// It reads only the shapes the file uses: "## version", "### group", "- item" and paragraphs.

/**
 * @param {string} md
 * @returns {{ intro: string[], releases: { title: string, notes: string[], groups: { title: string, items: string[] }[] }[] }}
 */
export function parseChangelog(md) {
  const intro = [];
  const releases = [];
  let release = null;
  let group = null;
  for (const raw of md.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim() || /^#\s/.test(line)) continue;
    let m;
    if ((m = /^##\s+(.+)$/.exec(line))) {
      release = { title: m[1].trim(), notes: [], groups: [] };
      group = null;
      releases.push(release);
    } else if ((m = /^###\s+(.+)$/.exec(line))) {
      if (!release) continue;
      group = { title: m[1].trim(), items: [] };
      release.groups.push(group);
    } else if ((m = /^\s*[-*]\s+(.+)$/.exec(line))) {
      if (group) group.items.push(m[1].trim());
      else if (release) release.notes.push(m[1].trim());
      else intro.push(m[1].trim());
    } else if (group && /^\s{2,}\S/.test(raw) && group.items.length) {
      group.items[group.items.length - 1] += ` ${line.trim()}`;
    } else if (release) {
      (group ? group.items : release.notes).push(line.trim());
    } else {
      intro.push(line.trim());
    }
  }
  return { intro, releases };
}

/**
 * The newest release, cut down to a few short lines for the "What is new" note.
 * Each line is the first sentence of an item, with code and bold marks removed.
 */
export function latestNews(md, count = 3) {
  const r = parseChangelog(md).releases[0];
  if (!r) return null;
  const items = r.groups.find((g) => /added|for learners/i.test(g.title))?.items ?? r.groups[0]?.items ?? [];
  const lines = items.slice(0, count).map((t) => {
    const plain = t.replace(/[`*]/g, '');
    const first = /^((?:[^.!?"]|"[^"]*"|[.!?](?!\s|$))+[.!?])(\s|$)/.exec(plain)?.[1] ?? plain;
    return first.replace(/:$/, '.');
  });
  return { id: r.title, lines };
}

/** Split text on `code` spans so the page can show them as code without raw HTML. */
export function codeSpans(text) {
  return text.split(/(`[^`]+`)/).filter(Boolean).map((part) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 1
      ? { code: true, text: part.slice(1, -1) }
      : { code: false, text: part.replace(/\*\*/g, '') },
  );
}
