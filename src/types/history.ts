import { z } from 'zod';

export const HistoryCategorySchema = z.enum([
  'science',
  'space',
  'society',
  'planet',
  'tech',
  'culture',
  'health',
]);

export const HistoryImageSchema = z.object({
  url: z.string().url(),
  fallbackUrls: z.array(z.string().url()).default([]),
  alt: z.string().min(3),
  credit: z.string().min(2),
  license: z.string().min(2),
  sourceUrl: z.string().url(),
});

export const HistoricalEventSchema = z.object({
  id: z.string().min(5),
  year: z.number().int().min(2006).max(2046),
  slot: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  category: HistoryCategorySchema,
  kind: z.enum(['real', 'projection']),
  title: z.string().min(5).max(80),
  hook: z.string().min(60).max(180),
  story: z.string().min(500).max(1400),
  keyFacts: z.array(z.object({ label: z.string(), value: z.string() })).min(4).max(6),
  whoWhere: z.object({
    people: z.array(z.string()),
    place: z.string(),
    date: z.string(),
  }),
  didYouKnow: z.string().min(20),
  legacy: z.string().min(20),
  impactScore: z.number().int().min(1000).max(15000),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  image: HistoryImageSchema.optional(),
  gallery: z.array(HistoryImageSchema).default([]),
  sources: z.array(z.object({ name: z.string(), url: z.string().url() })).min(1),
  narration: z.string().min(120).max(520),
  tags: z.array(z.string()).min(2),
});

export type HistoryCategory = z.infer<typeof HistoryCategorySchema>;
export type HistoryImage = z.infer<typeof HistoryImageSchema>;
export type HistoricalEvent = z.infer<typeof HistoricalEventSchema>;
