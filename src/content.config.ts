import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { labSchema } from './lib/lab-schema.mjs';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  i18n: defineCollection({ loader: () => [], schema: i18nSchema() }),
  labs: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/labs' }),
    schema: labSchema,
  }),
};
