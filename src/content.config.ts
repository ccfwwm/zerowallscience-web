import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const collections = {
  manual: defineCollection({
    loader: glob({ base: './src/content/manual', pattern: '*.md' }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      group: z.enum(['快速开始', '日常使用', '进阶功能', '更新与帮助']),
      keywords: z.string(),
      version: z.string().default('9.1.14'),
      steps: z.array(z.tuple([z.string(), z.string()])).default([]),
    }),
  }),
};
