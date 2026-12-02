/**
 * Content collections (rule book Part 6.2 and Part 7).
 * One JSON file per object in src/content/objects/; the build fails if any
 * file breaks the schema in src/content/schema.ts.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { objectSchema } from './content/schema.ts';

const objects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/objects' }),
  schema: objectSchema,
});

export const collections = { objects };
