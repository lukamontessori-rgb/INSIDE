/**
 * The object JSON contract (rule book Part 7.1) and the validation rules in
 * Part 7.3. Each test breaks one rule in a copy of the demo object.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { countWords, makeObjectSchema, objectSchema, type ObjectDoc } from '../../src/content/schema.ts';

const demo: ObjectDoc = JSON.parse(
  readFileSync(new URL('../../src/content/objects/demo-gearbox.json', import.meta.url), 'utf8'),
) as ObjectDoc;

/** A deep copy of the demo object, changed by `edit`. */
function variant(edit: (doc: ObjectDoc) => void): ObjectDoc {
  const doc = structuredClone(demo);
  edit(doc);
  return doc;
}

/** The error messages (with paths) the schema gives for a document. */
function errors(doc: unknown, schema = objectSchema): string[] {
  const result = schema.safeParse(doc);
  return result.success ? [] : result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
}

const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');

describe('the demo gearbox', () => {
  it('passes the schema', () => {
    expect(errors(demo)).toEqual([]);
  });
});

describe('Part 7.3 rule 1: ids are kebab-case and unique', () => {
  it('rejects a duplicate part id', () => {
    const doc = variant((d) => d.parts.push(structuredClone(d.parts[0])));
    expect(errors(doc).some((e) => e.includes('duplicate id "housing"'))).toBe(true);
  });

  it('rejects an id that is not kebab-case', () => {
    const doc = variant((d) => (d.parts[0].id = 'Fan_Blade'));
    expect(errors(doc).some((e) => e.startsWith('parts.0.id'))).toBe(true);
  });
});

describe('Part 7.3 rule 2: every reference points to something that exists', () => {
  const cases: [string, (d: ObjectDoc) => void][] = [
    ['systemId', (d) => (d.parts[0].systemId = 'nothing')],
    ['layerId', (d) => (d.parts[0].layerId = 'nothing')],
    ['connectsTo', (d) => d.parts[0].connectsTo.push('nothing')],
    ['fact sourceId', (d) => d.parts[0].facts.push({ label: 'Mass', value: '1', unit: 'kg', sourceId: 'nothing' })],
    ['funFact sourceId', (d) => (d.parts[0].funFact = { text: 'A fun fact.', sourceId: 'nothing' })],
    ['creditIds', (d) => d.model.creditIds.push('nothing')],
    ['tour highlight', (d) => (d.tour[1].highlight = ['nothing'])],
    ['tour animationId', (d) => (d.tour[5].play = { animationId: 'nothing', from: 0, to: 1, loop: false })],
    ['tour flows', (d) => (d.tour[0].flows = ['nothing'])],
    ['tour layer', (d) => (d.tour[0].layer = 9)],
    ['challenge answerPartId', (d) => (d.challenge[0].answerPartId = 'nothing')],
    ['keyNumbers sourceId', (d) => d.article.keyNumbers.push({ label: 'Teeth', value: '20', sourceId: 'nothing' })],
    ['flow animationId', (d) => d.flows.push({ id: 'oil', kind: 'other', name: 'Oil', pathNode: 'flow-oil', animationId: 'nothing' })],
  ];
  for (const [name, edit] of cases) {
    it(`rejects a missing ${name}`, () => {
      expect(errors(variant(edit)).some((e) => e.includes('does not exist') || e.includes('no layer has order'))).toBe(true);
    });
  }

  it('rejects a model url that does not match slug and contentVersion', () => {
    const doc = variant((d) => (d.model.url = '/models/demo-gearbox/9.9.9/demo-gearbox.glb'));
    expect(errors(doc).some((e) => e.startsWith('model.url'))).toBe(true);
  });
});

describe('Part 7.3 rule 4: word and character limits', () => {
  it('counts words', () => {
    expect(countWords('  The fan   pulls air. ')).toBe(4);
    expect(countWords('')).toBe(0);
  });

  it('rejects a part oneLine over 80 characters', () => {
    expect(errors(variant((d) => (d.parts[0].oneLine = 'x'.repeat(81)))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => (d.parts[0].oneLine = 'x'.repeat(80))))).toEqual([]);
  });

  it('rejects a part body over 80 words', () => {
    expect(errors(variant((d) => (d.parts[0].body = words(81)))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => (d.parts[0].body = words(80))))).toEqual([]);
  });

  it('rejects a tour step over 60 words, an intro over 150 and a history over 200', () => {
    expect(errors(variant((d) => (d.tour[0].text = words(61)))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => (d.article.intro = words(151)))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => (d.article.history = words(201)))).length).toBeGreaterThan(0);
  });

  it('rejects a oneLiner over 90 and a metaDescription over 155 characters', () => {
    expect(errors(variant((d) => (d.oneLiner = 'x'.repeat(91)))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => (d.metaDescription = 'x'.repeat(156)))).length).toBeGreaterThan(0);
  });
});

describe('Part 7.3 rule 5: counts', () => {
  it('needs 5-7 key parts', () => {
    const four = variant((d) => d.parts.slice(0, 2).forEach((p) => (p.keyPart = false)));
    expect(errors(four).some((e) => e.includes('keyPart'))).toBe(true);
    const eight = variant((d) => d.parts.slice(6, 8).forEach((p) => (p.keyPart = true)));
    expect(errors(eight).some((e) => e.includes('keyPart'))).toBe(true);
  });

  it('needs 6-12 tour steps, 5-8 questions, exactly 5 how-it-works steps and 3-5 FAQs', () => {
    expect(errors(variant((d) => d.tour.splice(5))).some((e) => e.startsWith('tour'))).toBe(true);
    expect(errors(variant((d) => d.challenge.splice(4))).some((e) => e.startsWith('challenge'))).toBe(true);
    expect(errors(variant((d) => d.article.howItWorks.pop())).length).toBeGreaterThan(0);
    expect(errors(variant((d) => d.article.howItWorks.push('One more.'))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => d.article.faq.pop())).length).toBeGreaterThan(0);
  });

  it('checks each question kind has what it needs', () => {
    expect(errors(variant((d) => delete d.challenge[0].answerPartId)).length).toBeGreaterThan(0);
    expect(errors(variant((d) => d.challenge[2].options?.forEach((o) => (o.correct = false)))).length).toBeGreaterThan(0);
    expect(errors(variant((d) => (d.challenge[4].correctOrder = ['only one'])))).not.toEqual([]);
  });
});

describe('Part 7.3 rule 6: every fact has a sourceId', () => {
  it('rejects a fact without one', () => {
    const doc = variant((d) => d.parts[0].facts.push({ label: 'Mass', value: '1', sourceId: '' }));
    const noSource = JSON.parse(JSON.stringify(doc)) as { parts: { facts: Record<string, unknown>[] }[] };
    delete noSource.parts[0].facts[0].sourceId;
    expect(errors(noSource).some((e) => e.startsWith('parts.0.facts.0.sourceId'))).toBe(true);
  });
});

describe('Part 7.3 rule 7: allowed licences only', () => {
  it('rejects CC BY-SA', () => {
    const doc = variant((d) => ((d.credits[0] as { licence: string }).licence = 'CC-BY-SA-4.0'));
    expect(errors(doc).some((e) => e.startsWith('credits.0.licence'))).toBe(true);
  });
});

describe('Part 7.3 rule 8: publishing needs a recent review', () => {
  const now = () => new Date('2026-12-02T12:00:00Z');
  const schema = makeObjectSchema(now);
  const reviewer = { name: 'A. Teacher', role: 'Physics teacher' };

  it('rejects published with no reviewers', () => {
    expect(errors(variant((d) => (d.status = 'published')), schema).some((e) => e.startsWith('reviewers'))).toBe(true);
  });

  it('rejects published with a review 12 months old or more', () => {
    const doc = variant((d) => {
      d.status = 'published';
      d.reviewers = [reviewer];
      d.lastReviewed = '2025-12-02';
    });
    expect(errors(doc, schema).some((e) => e.startsWith('lastReviewed'))).toBe(true);
  });

  it('accepts published with a reviewer and a review in the last 12 months', () => {
    const doc = variant((d) => {
      d.status = 'published';
      d.reviewers = [reviewer];
      d.lastReviewed = '2025-12-03';
    });
    expect(errors(doc, schema)).toEqual([]);
  });

  it('allows drafts without reviewers', () => {
    expect(errors(demo, schema)).toEqual([]);
  });
});

describe('Part 7.3 rule 9: model within the Part 13.2 budget', () => {
  it('rejects a model over 12 MB', () => {
    expect(errors(variant((d) => (d.model.bytes = 12_000_001))).some((e) => e.startsWith('model.bytes'))).toBe(true);
  });
});

describe('unknown fields', () => {
  it('rejects a field that is not in Part 7.1 (catches typos)', () => {
    const doc = { ...structuredClone(demo), colour: 'red' };
    expect(errors(doc).length).toBeGreaterThan(0);
  });
});
