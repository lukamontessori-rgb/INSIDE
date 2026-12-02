/**
 * The object file contract (rule book Part 7.1) and its validation rules
 * (Part 7.3). This MUST match Part 7.1 field for field.
 *
 * Kept outside content.config.ts so that plain Node scripts
 * (scripts/check-model.ts) and Vitest can use it too: `astro:content` only
 * exists inside Astro.
 *
 * Rule 3 of Part 7.3 (parts <-> .glb nodes) needs the model file, so it is
 * checked by scripts/check-model.ts, not here.
 */
import { z } from 'astro/zod';
import { MODEL_BUDGETS } from '../lib/budgets.ts';

// ---------------------------------------------------------------------------
// Limits (Part 7.1 comments, Part 7.3 rules 4, 5 and 9, Part 13.2)
// ---------------------------------------------------------------------------

export const LIMITS = {
  oneLinerChars: 90,
  metaDescriptionChars: 155,
  partOneLineChars: 80,
  partBodyWords: 80,
  tourTextWords: 60,
  introWords: 150,
  historyWords: 200,
  keyParts: { min: 5, max: 7 },
  tourSteps: { min: 6, max: 12 },
  challengeQuestions: { min: 5, max: 8 },
  howItWorksSteps: 5,
  faq: { min: 3, max: 5 },
  /** Part 13.2: compressed .glb for desktop. */
  modelBytesDesktop: MODEL_BUDGETS.desktop.bytes,
  /** Part 7.3 rule 8: a published object was reviewed less than 12 months ago. */
  reviewMaxAgeMonths: 12,
} as const;

/** The 4 licences allowed in a published object (Part 9). */
export const ALLOWED_LICENCES = ['CC0-1.0', 'CC-BY-4.0', 'PD-NASA', 'OWN'] as const;

/** Counts words the simple way: runs of non-space characters. */
export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length;
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER = /^\d+\.\d+\.\d+$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOUR = /^#[0-9A-Fa-f]{6}$/;

const id = z.string().regex(KEBAB, 'must be kebab-case, for example "fan-blade"');
const vec3 = z.tuple([z.number(), z.number(), z.number()]);
const isoDate = z
  .string()
  .regex(ISO_DATE, 'must be an ISO date (YYYY-MM-DD)')
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), 'is not a real date');
const maxChars = (n: number) => z.string().min(1).max(n, `must be at most ${n} characters`);
const maxWords = (n: number) =>
  z.string().min(1).refine((s) => countWords(s) <= n, { message: `must be at most ${n} words` });
const cameraView = z.object({ position: vec3, target: vec3 }).strict();

const factSchema = z
  .object({ label: z.string().min(1), value: z.string().min(1), unit: z.string().optional(), sourceId: id })
  .strict();

const partSchema = z
  .object({
    id,
    name: z.string().min(1),
    altNames: z.array(z.string().min(1)).optional(),
    systemId: id,
    layerId: id,
    keyPart: z.boolean(),
    oneLine: maxChars(LIMITS.partOneLineChars),
    body: maxWords(LIMITS.partBodyWords),
    facts: z.array(factSchema),
    connectsTo: z.array(id),
    funFact: z.object({ text: z.string().min(1), sourceId: id }).strict().optional(),
    simplified: z.string().min(1).optional(),
    explode: z
      .object({ dir: vec3, distance: z.number().positive(), stage: z.union([z.literal(1), z.literal(2)]) })
      .strict()
      .optional(),
    labelAnchor: vec3.optional(),
  })
  .strict();

const animationSchema = z
  .object({
    id,
    clip: z.string().min(1),
    name: z.string().min(1),
    durationSec: z.number().positive(),
    loop: z.boolean(),
    realSpeedNote: z.string().min(1),
  })
  .strict();

const flowSchema = z
  .object({
    id,
    kind: z.enum(['air', 'fuel', 'exhaust', 'electricity', 'blood-oxygen-rich', 'blood-oxygen-poor', 'other']),
    name: z.string().min(1),
    pathNode: z.string().min(1),
    animationId: id.optional(),
  })
  .strict();

const tourStepSchema = z
  .object({
    id,
    title: z.string().min(1),
    text: maxWords(LIMITS.tourTextWords),
    camera: cameraView.optional(),
    focusPartIds: z.array(id).optional(),
    layer: z.number().int().min(0).optional(),
    xray: z.boolean().optional(),
    explode: z.number().min(0).max(1).optional(),
    cut: z
      .object({ axis: z.enum(['x', 'y', 'z']), position: z.number() })
      .strict()
      .nullable()
      .optional(),
    highlight: z.array(id).optional(),
    hide: z.array(id).optional(),
    play: z
      .object({ animationId: id, from: z.number().min(0), to: z.number().min(0), loop: z.boolean() })
      .strict()
      .optional(),
    flows: z.array(id).optional(),
  })
  .strict();

const questionSchema = z
  .object({
    id,
    kind: z.enum(['find', 'choice', 'order']),
    prompt: z.string().min(1),
    answerPartId: id.optional(),
    options: z
      .array(z.object({ text: z.string().min(1), correct: z.boolean(), why: z.string().min(1) }).strict())
      .optional(),
    correctOrder: z.array(z.string().min(1)).optional(),
    explanation: z.string().min(1),
  })
  .strict();

const articleSchema = z
  .object({
    intro: maxWords(LIMITS.introWords),
    howItWorks: z
      .array(z.string().min(1))
      .length(LIMITS.howItWorksSteps, `must have exactly ${LIMITS.howItWorksSteps} steps`),
    keyNumbers: z.array(factSchema),
    history: maxWords(LIMITS.historyWords),
    faq: z
      .array(z.object({ q: z.string().min(1), a: z.string().min(1) }).strict())
      .min(LIMITS.faq.min)
      .max(LIMITS.faq.max),
  })
  .strict();

const sourceSchema = z
  .object({
    id,
    title: z.string().min(1),
    author: z.string().min(1),
    publisher: z.string().min(1),
    url: z.url().optional(),
    year: z.number().int().optional(),
    kind: z.enum(['book', 'paper', 'official', 'manufacturer', 'museum', 'university']),
    accessed: isoDate,
  })
  .strict();

const creditSchema = z
  .object({
    id,
    title: z.string().min(1),
    author: z.string().min(1),
    sourceUrl: z.url(),
    licence: z.enum(ALLOWED_LICENCES), // Part 7.3 rule 7
    changes: z.string().min(1),
    creditLine: z.string().min(1),
  })
  .strict();

const baseObjectSchema = z
  .object({
    slug: id,
    contentVersion: z.string().regex(SEMVER, 'must look like "1.2.0"'),
    status: z.enum(['draft', 'review', 'published']),
    world: z.enum(['machines', 'space', 'body', 'molecules', 'history']),
    title: z.string().min(1),
    oneLiner: maxChars(LIMITS.oneLinerChars),
    metaDescription: maxChars(LIMITS.metaDescriptionChars),
    exploreMinutes: z.number().positive(),
    lastReviewed: isoDate,
    reviewers: z.array(z.object({ name: z.string().min(1), role: z.string().min(1) }).strict()),
    model: z
      .object({
        url: z.string().min(1),
        bytes: z.number().int().positive(),
        sha256: z.string().regex(/^[0-9a-f]{64}$/, 'must be a lower-case hex SHA-256'),
        triangles: z.number().int().positive(),
        realSizeMeters: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]),
        creditIds: z.array(id).min(1),
      })
      .strict(),
    poster: z.object({ src: z.string().startsWith('/'), alt: z.string().min(1) }).strict(),
    camera: cameraView,
    systems: z.array(z.object({ id, name: z.string().min(1), colour: z.string().regex(HEX_COLOUR) }).strict()).min(1),
    layers: z.array(z.object({ id, name: z.string().min(1), order: z.number().int().min(0) }).strict()).min(1),
    parts: z.array(partSchema).min(1),
    animations: z.array(animationSchema),
    flows: z.array(flowSchema),
    tour: z.array(tourStepSchema).min(LIMITS.tourSteps.min).max(LIMITS.tourSteps.max),
    challenge: z.array(questionSchema).min(LIMITS.challengeQuestions.min).max(LIMITS.challengeQuestions.max),
    article: articleSchema,
    simplifications: z.array(z.string().min(1)),
    sources: z.array(sourceSchema),
    credits: z.array(creditSchema).min(1),
    related: z.array(id),
  })
  .strict();

export type ObjectDoc = z.infer<typeof baseObjectSchema>;
export type Part = ObjectDoc['parts'][number];

// ---------------------------------------------------------------------------
// Cross-field rules (Part 7.3 rules 1, 2, 5, 8, 9)
// ---------------------------------------------------------------------------

type Ctx = { addIssue: (issue: { code: 'custom'; message: string; path: (string | number)[] }) => void };

function uniqueIds(ctx: Ctx, list: { id: string }[], path: string): Set<string> {
  const seen = new Set<string>();
  list.forEach((item, i) => {
    if (seen.has(item.id)) ctx.addIssue({ code: 'custom', message: `duplicate id "${item.id}"`, path: [path, i, 'id'] });
    seen.add(item.id);
  });
  return seen;
}

function mustExist(ctx: Ctx, known: Set<string>, value: string | undefined, kind: string, path: (string | number)[]) {
  if (value !== undefined && !known.has(value)) {
    ctx.addIssue({ code: 'custom', message: `${kind} "${value}" does not exist`, path });
  }
}

/** Adds whole months in UTC: 2026-01-31 + 1 month = 2026-03-03, which is fine for a 12-month check. */
function addMonths(date: Date, months: number): Date {
  const d = new Date(date.getTime());
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

/** Builds the schema. `now` is only used for the "reviewed in the last 12 months" rule. */
export function makeObjectSchema(now: () => Date = () => new Date()) {
  return baseObjectSchema.superRefine((doc, ctx) => {
    // Rule 1: ids unique inside their list.
    const systems = uniqueIds(ctx, doc.systems, 'systems');
    const layers = uniqueIds(ctx, doc.layers, 'layers');
    const parts = uniqueIds(ctx, doc.parts, 'parts');
    const animations = uniqueIds(ctx, doc.animations, 'animations');
    const flows = uniqueIds(ctx, doc.flows, 'flows');
    uniqueIds(ctx, doc.tour, 'tour');
    uniqueIds(ctx, doc.challenge, 'challenge');
    const sources = uniqueIds(ctx, doc.sources, 'sources');
    const credits = uniqueIds(ctx, doc.credits, 'credits');

    const layerOrders = new Set<number>();
    doc.layers.forEach((layer, i) => {
      if (layerOrders.has(layer.order)) {
        ctx.addIssue({ code: 'custom', message: `two layers have order ${layer.order}`, path: ['layers', i, 'order'] });
      }
      layerOrders.add(layer.order);
    });

    // Model file location (Part 8.10): /models/<slug>/<contentVersion>/<slug>.glb
    const expectedUrl = `/models/${doc.slug}/${doc.contentVersion}/${doc.slug}.glb`;
    if (doc.model.url !== expectedUrl) {
      ctx.addIssue({ code: 'custom', message: `must be "${expectedUrl}"`, path: ['model', 'url'] });
    }

    // Rule 2: every reference points to something that exists.
    doc.model.creditIds.forEach((c, i) => mustExist(ctx, credits, c, 'credit', ['model', 'creditIds', i]));
    doc.parts.forEach((part, p) => {
      mustExist(ctx, systems, part.systemId, 'system', ['parts', p, 'systemId']);
      mustExist(ctx, layers, part.layerId, 'layer', ['parts', p, 'layerId']);
      part.connectsTo.forEach((c, i) => mustExist(ctx, parts, c, 'part', ['parts', p, 'connectsTo', i]));
      part.facts.forEach((f, i) => mustExist(ctx, sources, f.sourceId, 'source', ['parts', p, 'facts', i, 'sourceId']));
      mustExist(ctx, sources, part.funFact?.sourceId, 'source', ['parts', p, 'funFact', 'sourceId']);
    });
    doc.flows.forEach((flow, f) => mustExist(ctx, animations, flow.animationId, 'animation', ['flows', f, 'animationId']));
    doc.tour.forEach((step, s) => {
      const at = (field: string, i?: number) => (i === undefined ? ['tour', s, field] : ['tour', s, field, i]);
      step.focusPartIds?.forEach((p, i) => mustExist(ctx, parts, p, 'part', at('focusPartIds', i)));
      step.highlight?.forEach((p, i) => mustExist(ctx, parts, p, 'part', at('highlight', i)));
      step.hide?.forEach((p, i) => mustExist(ctx, parts, p, 'part', at('hide', i)));
      step.flows?.forEach((f, i) => mustExist(ctx, flows, f, 'flow', at('flows', i)));
      mustExist(ctx, animations, step.play?.animationId, 'animation', ['tour', s, 'play', 'animationId']);
      if (step.layer !== undefined && !layerOrders.has(step.layer)) {
        ctx.addIssue({ code: 'custom', message: `no layer has order ${step.layer}`, path: at('layer') });
      }
      if (step.play) {
        const anim = doc.animations.find((a) => a.id === step.play?.animationId);
        if (step.play.from > step.play.to) {
          ctx.addIssue({ code: 'custom', message: '"from" is after "to"', path: ['tour', s, 'play'] });
        }
        if (anim && step.play.to > anim.durationSec) {
          ctx.addIssue({ code: 'custom', message: `"to" is past the clip's ${anim.durationSec} s`, path: ['tour', s, 'play', 'to'] });
        }
      }
    });
    doc.challenge.forEach((q, i) => {
      const path = ['challenge', i];
      if (q.kind === 'find') {
        if (q.answerPartId === undefined) ctx.addIssue({ code: 'custom', message: 'a "find" question needs answerPartId', path });
        mustExist(ctx, parts, q.answerPartId, 'part', [...path, 'answerPartId']);
      }
      if (q.kind === 'choice' && (!q.options || q.options.length < 2 || !q.options.some((o) => o.correct))) {
        ctx.addIssue({ code: 'custom', message: 'a "choice" question needs 2+ options and at least one correct', path });
      }
      if (q.kind === 'order' && (!q.correctOrder || q.correctOrder.length < 2)) {
        ctx.addIssue({ code: 'custom', message: 'an "order" question needs 2+ items in correctOrder', path });
      }
    });
    // Rule 6 (every fact has a sourceId) is enforced by the field being required; here it must also exist.
    doc.article.keyNumbers.forEach((k, i) =>
      mustExist(ctx, sources, k.sourceId, 'source', ['article', 'keyNumbers', i, 'sourceId']),
    );

    // Rule 5: 5-7 key parts.
    const keyParts = doc.parts.filter((p) => p.keyPart).length;
    if (keyParts < LIMITS.keyParts.min || keyParts > LIMITS.keyParts.max) {
      ctx.addIssue({
        code: 'custom',
        message: `needs ${LIMITS.keyParts.min}-${LIMITS.keyParts.max} parts with keyPart: true, has ${keyParts}`,
        path: ['parts'],
      });
    }

    // Rule 8: published needs reviewers and a review in the last 12 months.
    if (doc.status === 'published') {
      if (doc.reviewers.length === 0) {
        ctx.addIssue({ code: 'custom', message: 'a published object needs at least one reviewer', path: ['reviewers'] });
      }
      const reviewed = new Date(`${doc.lastReviewed}T00:00:00Z`);
      if (addMonths(reviewed, LIMITS.reviewMaxAgeMonths) <= now()) {
        ctx.addIssue({ code: 'custom', message: 'a published object must be reviewed less than 12 months ago', path: ['lastReviewed'] });
      }
    }

    // Rule 9: model size within the Part 13.2 budget.
    if (doc.model.bytes > LIMITS.modelBytesDesktop) {
      ctx.addIssue({
        code: 'custom',
        message: `model is ${doc.model.bytes} bytes; the budget is ${LIMITS.modelBytesDesktop}`,
        path: ['model', 'bytes'],
      });
    }
  });
}

export const objectSchema = makeObjectSchema();
