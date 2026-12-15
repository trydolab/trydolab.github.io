// The lab content contract. One source of truth: the site build (src/content.config.ts)
// and the audit script (scripts/audit) both import this file.
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use lower-case words joined by hyphens');
// A real date. A blank value (YAML null) would otherwise become 1 January 1970 and pass as very old.
const day = z.preprocess((v) => (v === null || v === '' ? undefined : v), z.coerce.date({ error: 'write a real date, like 2026-12-13' }));

/* ---------- Contract v2 (journey-first mission template). Every v2 field is optional. ---------- */

export const STAGES = ['use', 'retrieve', 'task', 'autonomous', 'extension', 'foundations'];
// Learn lists three harnesses: Microsoft Copilot, Customer Conversation and standard (agents
// overview, read 2026-12-13). Whether a fourth ("Copilot chat") is current is TO VERIFY.
// "any" is ours, not a Learn harness: a foundation step that works the same on every harness. We build on standard.
export const HARNESSES = ['microsoft-copilot', 'standard', 'customer-conversation', 'any', 'none'];
export const STUDIO_STAGES = ['task', 'autonomous', 'foundations'];
// Labs written before contract v2. While one has no `stage`, the path and product rules skip it,
// so it passes unchanged. Adding `stage` opts it in to every v2 rule. This list only shrinks.
export const LEGACY_LABS = ['level-50-see-it', 'level-100-ask-and-delegate', 'level-100-catch-up-and-follow-up', 'level-200-build-a-helper', 'level-300-measure-and-scale', 'sample-placeholder'];
// The seven "What you need" rows, in display order. Keys match the journeys' `needs` rows.
export const INFRA_ROWS = ['licence', 'environment', 'solution', 'publisher', 'connection_reference', 'environment_variable', 'credits'];
export const INFRA_VALUES = ['needed', 'optional', 'not-needed'];
// Use, retrieval (Agent Builder) and Cowork never need these. The Power Platform foundations start at Task.
export const NO_INFRA_STAGES = ['use', 'retrieve', 'extension'];
export const NO_INFRA_ROWS = ['environment', 'solution', 'publisher', 'connection_reference', 'environment_variable'];
// Journey step `infra` tags (journeys-draft.md) that belong to Task and later. Never on a use, retrieval or Cowork step.
export const TASK_INFRA_TAGS = ['environment', 'dev-environment', 'test-environment', 'studio-access', 'publisher', 'solution', 'connection', 'connection_reference', 'environment_variable', 'workflow', 'managed-environment-optional', 'passed-safety-replay'];
/**
 * The sidecar next to a capture of a product screen: <stem>.json beside <stem>.light.webp and <stem>.dark.webp.
 * It is the privacy record: per theme, how many private details were painted over. Boxes are in percent of each
 * picture, so they survive a resize. A whole-screen capture with no outline says `highlight: "none"` and has no boxes
 * (coordinator decision, 2026-12-14); every other sidecar has at least one box per theme.
 */
const pct = z.number().min(0).max(100);
export const sidecarSchema = z
  .object({
    captured_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'captured_at is a day, like 2026-12-13'),
    highlight: z.literal('none').optional(),
    themes: z
      .object(Object.fromEntries(['light', 'dark'].map((theme) => [theme, z
        .object({
          redactions: z.number().int().min(0),
          boxes: z.array(z.object({ n: z.number().int().min(1).max(9), x: pct, y: pct, w: pct.positive(), h: pct.positive() }).strict()
            .refine((b) => b.x + b.w <= 100 && b.y + b.h <= 100, 'a box must sit inside the picture')),
        })
        .strict()])))
      .strict(),
  })
  .strict()
  .superRefine((s, ctx) => {
    for (const theme of ['light', 'dark']) {
      const n = s.themes[theme].boxes.length;
      if (s.highlight === 'none' && n) ctx.addIssue({ code: 'custom', path: ['themes', theme, 'boxes'], message: 'a capture with highlight none has no boxes' });
      if (s.highlight !== 'none' && !n) ctx.addIssue({ code: 'custom', path: ['themes', theme, 'boxes'], message: 'an outlined capture needs at least one box; a capture with no outline says highlight: none' });
    }
  });

// Every tag the design uses today. A new tag is a warning, so the list can grow without breaking the build.
export const KNOWN_INFRA_TAGS = [...TASK_INFRA_TAGS, 'm365-account', 'agent-builder', 'sharepoint-or-onedrive', 'chat-or-cowork', 'cowork', 'onedrive', 'agent', 'log'];
export const HIGHLIGHT_MODES = ['burned', 'overlay'];
export const CAPTION_MAX_WORDS = 12;
export const WHY_MAX_SENTENCES = 3;
export const ALT_MIN_WORDS = 5;

const infraValue = z.enum(INFRA_VALUES);
const infrastructure = z.object(Object.fromEntries(INFRA_ROWS.map((r) => [r, infraValue]))).strict();

// A numbered outline on a step picture. Point at the control by CSS selector (the capture tool
// records its box) or by a box in pixels of the final, cropped picture (the same in light and dark).
// The step text names it with the same number: "(1)".
const highlight = z
  .object({
    n: z.number().int().min(1).max(9),
    selector: text.optional(),
    box: z.object({ x: z.number().min(0), y: z.number().min(0), width: z.number().positive(), height: z.number().positive() }).strict().optional(),
  })
  .strict()
  .superRefine((h, ctx) => {
    if (!h.selector && !h.box) ctx.addIssue({ code: 'custom', message: 'a highlight needs a "selector" or a "box"' });
  });

// The plain-words model: one line a child can follow, the architect's view in a fold, one small diagram.
// A diagram is a picture in public/ with alt text and a text version, so it reads without the picture.
const model = z
  .object({
    plain: text,
    architect: text.optional(),
    diagram: z.object({ src: text, alt: text, text: text }).strict().optional(),
  })
  .strict();

// A trap is either a step people skip ("What breaks if you skip it") or a mistake people make
// ("What goes wrong").
const trap = z.object({ trap: text, type: z.enum(['skip', 'mistake']).default('skip'), breaks: text, fix: text }).strict();

// A "Show me" picture for one step. Always a light and a dark version, with alt text and a date.
// Pictures live in public/. A placeholder picture is allowed only in a placeholder lab.
const screenshot = z
  .object({
    light: text,
    dark: text,
    alt: text,
    captured: day,
    placeholder: z.boolean().default(false),
    // How the dark picture was made. "real" is a true dark-mode capture. "dimmed" is the light
    // picture made darker. "light-only" means there is no dark picture yet (light and dark match).
    dark_status: z.enum(['real', 'dimmed', 'light-only']).default('real'),
    // v2: numbered outlines (E12) and a short caption: what to look for. The audit checks both.
    // Two modes (coordinator decision, 2026-12-13). "burned": the capture tool drew the outlines and
    // numbers into the picture and wrote <stem>.json next to it; the site draws nothing (the default).
    // "overlay": a site or self capture; the site draws numbered boxes over a clean picture.
    // A bare list is shorthand for { mode: burned, marks: [...] }.
    highlight: z
      .union([z.array(highlight).min(1), z.object({ mode: z.enum(HIGHLIGHT_MODES).default('burned'), marks: z.array(highlight).min(1) }).strict()])
      .transform((h) => (Array.isArray(h) ? { mode: 'burned', marks: h } : h))
      .optional(),
    caption: text.optional(),
    // Whose screen it shows (sidecar contract, coordinator decision 2026-12-14). "product" (the default): a
    // tenant page, so a real capture ships <stem>.json with its redaction counts, burned or overlay.
    // "site": a capture of this site's own pages (made-up data). Only these may skip the sidecar.
    source: z.enum(['product', 'site']).default('product'),
  })
  .strict();

const uiToken = z.string().regex(/^\{\{ui:[a-z0-9]+(-[a-z0-9]+)*\}\}$/, 'write each label as {{ui:id}}');

// "What you should see" card. Used instead of a picture when there is no real screenshot.
// kind "file": a real excerpt of a file from the starter pack, read at build time.
// kind "drawing": a simple drawing made only from verified UI labels. It is never a real screenshot.
// kind "page": a step about this lab page itself ("read the card above"). No product screen, so no capture.
// A page card may link to a free tool on this site (S8: the Skill Starter, the Skill Worth Calculator).
const see = z
  .object({
    kind: z.enum(['file', 'drawing', 'page']),
    says: text,
    screen: text.optional(),
    labels: z.array(uiToken).default([]),
    file: z.string().regex(/^[a-z0-9][a-z0-9._/-]*$/, 'a path inside the starter pack folder').optional(),
    lines: z.number().int().min(1).max(30).default(12),
    start: z.number().int().min(1).default(1),
    link: z.object({ href: z.string().regex(/^\/[a-z0-9-]+\/(?:\?[a-z]+=[a-z0-9-]+)?$/, 'a page on this site, like /skill-starter/'), text }).strict().optional(),
  })
  .strict()
  .superRefine((s, ctx) => {
    if (s.kind === 'file' && !s.file) ctx.addIssue({ code: 'custom', message: 'a file card needs "file"' });
    if (s.kind === 'drawing' && (!s.screen || !s.labels.length)) {
      ctx.addIssue({ code: 'custom', message: 'a drawing needs "screen" and at least one label' });
    }
    if (s.link && s.kind !== 'page') ctx.addIssue({ code: 'custom', message: 'only a page card can link to a tool on this site' });
  });

// The audit, not the schema, insists on a picture or a card per step, so the error message can be plain.
// `link` is a page on this site the step opens, shown as a link under the step text (pilot-preview-notes.md):
// step pages have no left menu, so a step never says "in the site menu".
// `caution: credits` shows the credits warning right before a step that lets real events start runs
// (the autonomous path, owner-directed 2026-12-13). The audit asks for it on every enable step.
export const CAUTIONS = ['credits'];
// Parity row 8 (#72): where a step looks or behaves differently on the Microsoft Copilot harness, one folded line says
// how. Learn only, so it never guesses: a Microsoft Learn page and that page's date. Where Learn is silent, no note.
const harnessNote = z
  .object({
    text,
    source: z.string().regex(/^https:\/\/learn\.microsoft\.com\//, 'a Microsoft Learn page'),
    learn_date: day,
  })
  .strict();
// A short before-and-after box under a step's picture (C1 5.4, "Why the description matters"). The step's own
// picture is the "before". The "after" has its own picture, a quiet "Picture coming" slot until it is captured; the
// audit checks it like any step picture, so its markers "(n)" go in after.says.
const compareSide = z.object({ label: text, says: text, quote: z.string().trim().min(1).optional() }).strict();
const compare = z
  .object({
    title: text,
    lines: z.array(text).min(1).max(4),
    before: compareSide,
    after: compareSide.extend({ screenshot }),
  })
  .strict();
// An optional stretch, folded at the end of a step (C1 5.4, "Make it even better"). It never adds a step and never
// counts toward "done". Only the first challenge may be worked, so the rest stay real challenges.
const stretch = z
  .object({
    title: text,
    intro: text,
    challenges: z
      .array(z.object({ ask: text, worked: text.optional() }).strict())
      .min(2)
      .max(5)
      .refine((cs) => cs.slice(1).every((c) => !c.worked), 'only the first challenge can be worked'),
    end: text,
  })
  .strict();
const step = z
  .object({
    instruction: text,
    prompt: z.string().trim().min(1).optional(),
    help: z.string().trim().min(1).optional(),
    link: z.object({ href: z.string().regex(/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/, 'a site path like /simulator/'), text }).strict().optional(),
    caution: z.enum(CAUTIONS).optional(),
    screenshot: screenshot.optional(),
    compare: compare.optional(),
    stretch: stretch.optional(),
    see: see.optional(),
    harness_note: harnessNote.optional(),
  })
  .strict();

const answer = z.object({ answer: text, why: text }).strict();

// One quiz question. "single" has exactly one right option. "multiple" has two or more.
const option = z.object({ text, correct: z.boolean(), why: text }).strict();
const question = z
  .object({
    type: z.enum(['single', 'multiple']),
    question: text,
    options: z.array(option).min(2).max(5),
  })
  .strict()
  .superRefine((q, ctx) => {
    const right = q.options.filter((o) => o.correct).length;
    if (q.type === 'single' && right !== 1) ctx.addIssue({ code: 'custom', message: 'a single-choice question needs exactly 1 correct option' });
    if (q.type === 'multiple' && (right < 2 || right === q.options.length)) {
      ctx.addIssue({ code: 'custom', message: 'a multiple-choice question needs 2 or more correct options, and at least 1 wrong one' });
    }
  });

const quiz = z
  .object({
    pass_percent: z.number().int().min(1).max(100).default(80),
    questions: z.array(question).min(3, 'the end-of-lab quiz needs 3 or 4 questions').max(4, 'the end-of-lab quiz needs 3 or 4 questions'),
  })
  .strict()
  .superRefine((qz, ctx) => {
    const types = new Set(qz.questions.map((q) => q.type));
    if (!types.has('single') || !types.has('multiple')) {
      ctx.addIssue({ code: 'custom', message: 'the quiz needs at least one single-choice and one multiple-choice question' });
    }
  });

const exercise = z
  .object({
    verb: text,
    title: text,
    minutes: z.number().int().positive(),
    tool: text,
    outcome: text,
    steps: z.array(step).min(3, 'an exercise needs 3 to 5 steps').max(5, 'an exercise needs 3 to 5 steps'),
    result_check: text,
    reveal: text,
    check: z.object({ question: text, correct: answer, incorrect: answer }).strict(),
    stuck: z.array(z.object({ problem: text, fix: text }).strict()).min(1),
    // A stretch that needs more access. It never blocks "done": a lab is done when its quiz is
    // passed and every exercise that is not optional is ticked.
    optional: z.boolean().default(false),
  })
  .strict();

const need = z.array(text).min(1);

export const labSchema = z
  .object({
    slug,
    title: text,
    level: z.union([z.literal(50), z.literal(100), z.literal(200), z.literal(300)]),
    duration: z.number().int().positive(),
    track: z.enum(['bright-bikes', 'customer-service', 'sales', 'finance', 'hr', 'it', 'legal', 'marketing']).optional(),
    persona: text,
    products: z.array(text).min(1),
    setup: z
      .object({
        floor: z.object({ summary: text, needs: need }).strict(),
        ceiling: z.object({ summary: text, needs: need }).strict().optional(),
        own_account: need,
        // A plain "what could this cost, and how to put a limit on it" box. Verified facts only; TO VERIFY otherwise.
        cost: z.object({ could_cost: need, limit: need }).strict().optional(),
      })
      .strict(),
    credits_estimate: z.object({ floor: text, ceiling: text.optional() }).strict(),
    last_verified: day,
    verified_on: z.object({ surface: text, tenant: text, locale: text }).strict(),
    ui_labels: z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)).default([]),
    status: z.enum(['current', 'preview', 'retired']).default('current'),
    successor: slug.nullable().default(null),
    first_win_minutes: z.number().int().min(1).max(5, 'the first win must come within 5 minutes'),
    starter_pack: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'name of a folder in pack/').optional(),
    prev: slug.nullable(),
    next: slug.nullable(),
    promise: text,
    scenario: text,
    preview: z.boolean().default(false),
    placeholder: z.boolean().default(false),
    // True only for the template sample lab. It shows the "only tests the lab template" banner.
    sample: z.boolean().default(false),
    exercises: z.array(exercise).min(1),
    quiz,
    finish: z
      .object({
        takeaways: z.array(text).min(1),
        stopwatch: text.optional(),
        challenge: text.optional(),
        cleanup: z.array(text).optional(),
      })
      .strict(),
    sources: z.array(z.object({ title: text, url: z.string().url() }).strict()).min(1),

    /* v2 (site-ia.md E6). All optional, so labs written before v2 pass unchanged. */
    // Which paths list this page. Ids must exist in src/data/journeys.ts (the audit checks).
    journeys: z.array(slug).min(1).optional(),
    stage: z.enum(STAGES).optional(),
    // "none" for Agent Builder, Copilot Chat and Cowork. The audit asks for it on task and autonomous pages.
    harness: z.enum(HARNESSES).optional(),
    // A short access chip, for example "Copilot Chat is enough". The seven rows say the detail.
    access: text.max(60, 'keep the access chip to 60 characters').optional(),
    infrastructure: infrastructure.optional(),
    // Which licence the licence row means, in plain words: "Copilot Chat with a work account. No add-on licence."
    // Shown in the licence row. The audit asks for it when the licence row is needed or optional.
    licence_name: text.max(90, 'keep licence_name to 90 characters').optional(),
    why: text.optional(),
    model: model.optional(),
    traps: z.array(trap).min(1).optional(),
    keep: text.optional(),
    // The scenario card: one file in src/data/scenarios/<id>.yml. Replaces `track` for new labs.
    scenario_id: slug.optional(),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (!d.track && !d.scenario_id) ctx.addIssue({ code: 'custom', path: ['track'], message: 'give a track (labs before v2) or a scenario_id' });
    if (!d.starter_pack && !d.scenario_id) ctx.addIssue({ code: 'custom', path: ['starter_pack'], message: 'give a starter_pack, or a scenario_id for a lab with no pack' });
  });

/** The tick ids that count toward "done": every exercise that is not optional, as "exercise-n". */
export const requiredExerciseIds = (lab) =>
  lab.exercises.flatMap((e, i) => (e.optional ? [] : [`exercise-${i + 1}`]));

/** True when any step shows a drawing instead of a real screenshot. */
export const hasDrawings = (lab) => lab.exercises.some((e) => e.steps.some((s) => s.see?.kind === 'drawing'));

/**
 * A draft is a v2 lab nobody has walked as a real lesson: a v2 sample (template-only) or a v2 lab that is
 * still a placeholder. Drafts earn no badge, points or rank, never count toward a path, and show
 * "Not walked yet" instead of a date. Labs written before v2 keep their old behaviour (their tests use it).
 */
export const isDraft = (lab) => !!lab?.stage && (!!lab.sample || !!lab.placeholder);

/** One rule for the trophy shelf, points and path totals. */
export const countsForCompletion = (lab) => !!lab && !isDraft(lab) && lab.status !== 'retired' && Array.isArray(lab.quiz?.questions) && lab.quiz.questions.length > 0;

export const LEVEL_NAMES = {
  50: 'See it',
  100: 'Ask and Delegate',
  200: 'Build a Helper',
  300: 'Measure and Scale',
};
