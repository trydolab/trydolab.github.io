// Learners never see the internal marker "TO VERIFY" (parity critic, top-10 item 7). Source and front matter keep it, so
// the audit still counts what is not yet checked. At build time (src/middleware.ts) each page's text says it calmly:
// "not yet checked in our demo", in a small badge, or "Check this with your admin" where the sentence asks the learner
// to check. Attribute text (alt, aria-label, title) gets the same words, without the badge.

const QUALIFIERS = 'on screen|on your tenant|for your tenant|with your admin|in a live account|before you|before|what|whether|that|how|which|where|if';
const MARK = new RegExp(`\\b(?:(is|are) )?TO VERIFY(:)?(?: (${QUALIFIERS})\\b)?`, 'g');

/** The calm words for one marker, before capitals. */
function words(verb, colon, qualifier) {
  if (verb) return `${verb} not yet checked${qualifier === 'on screen' ? ' on screen' : ''} in our demo`;
  switch (qualifier) {
    case 'on your tenant':
    case 'for your tenant':
      return 'check this on your tenant';
    case 'with your admin':
      return 'check this with your admin';
    case 'on screen':
      return 'not yet checked on screen in our demo';
    case 'in a live account':
      return 'not yet checked in a live account';
    case undefined:
      return `not yet checked in our demo${colon ? ':' : ''}`;
    default:
      return `check ${qualifier}`;
  }
}

/** True when the text before a marker ends a sentence (or there is none), so the words start with a capital. */
const startsSentence = (before) => !before.trim() || /[.!?:]\s*$/.test(before);

/** Replace every marker in plain text. `wrap` turns the calm words into the badge. */
export function calmText(text, wrap = (w) => w) {
  return text.replace(MARK, (_m, verb, colon, qualifier, offset) => {
    let w = words(verb, colon, qualifier);
    // "is"/"are" stays with the sentence; only the words after it go in the badge.
    const lead = verb ? `${verb} ` : '';
    let rest = verb ? w.slice(lead.length) : w;
    if (!verb && startsSentence(text.slice(0, offset))) rest = rest[0].toUpperCase() + rest.slice(1);
    return `${lead}${wrap(rest)}`;
  });
}

const BADGE = (w) => `<span class="bb-unchecked" data-unchecked>${w}</span>`;

/** A whole HTML page: text gets the badge, attribute values get the plain words; scripts and styles are left alone. */
export function calmUnchecked(html) {
  if (!html.includes('TO VERIFY')) return html;
  return html
    .split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/i)
    .map((part) => {
      if (!part.includes('TO VERIFY')) return part;
      if (/^<(script|style)/i.test(part)) return part;
      if (part.startsWith('<')) return calmText(part);
      return calmText(part, BADGE);
    })
    .join('');
}
