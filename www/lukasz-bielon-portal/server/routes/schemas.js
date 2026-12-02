import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Podaj poprawny e-mail.'), 
  password: z.string().min(6, 'Hasło musi mieć min. 6 znaków.')
});
export const articleSchema = z.object({
  title: z.string().min(3, 'Tytuł jest za krótki.').max(180),
  slug: z.string().max(120).optional().or(z.literal('')),
  excerpt: z.string().max(400).default(''),
  content: z.string().max(60000).default(''),
  cover: z.string().max(500).default(''),
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  tags: z.array(z.string().max(40)).max(15).default([]),
  status: z.enum(['draft', 'scheduled', 'published']).default('draft'),
  featured: z.boolean().default(false),
  publishAt: z.string().max(30).nullable().optional(),
  author: z.string().max(80).default('Redakcja')
});
export const commentSchema = z.object({
  author: z.string().min(2, 'Podpis jest za krótki.').max(40),
  body: z.string().min(3, 'Komentarz jest za krótki.').max(1200),
  website: z.string().max(0).optional().or(z.literal(''))
});
export const pollVoteSchema = z.object({ option: z.coerce.number().int().min(0).max(9) });
export const librarySchema = z.object({
  type: z.enum(['meme', 'shorts', 'title', 'description', 'facebook-post', 'thumbnail', 'quote', 'poll', 'quiz', 'news', 'script', 'live-idea']),
  title: z.string().min(1).max(160),
  payload: z.record(z.any()).default({})
});
export const tiktokSchema = z.object({
  url: z.string().url('Podaj poprawny URL.'),
  title: z.string().min(2).max(180),
  thumbnail: z.string().max(500).optional().or(z.literal('')),
  featured: z.boolean().default(false)
});
export const eventSchema = z.object({
  name: z.string().min(2).max(160),
  organization: z.string().max(80).default('PRIME'),
  date: z.string().min(8).max(30),
  location: z.string().max(160).default(''),
  poster: z.string().max(500).default(''),
  description: z.string().max(3000).default(''),
  status: z.enum(['upcoming', 'live', 'finished']).default('upcoming'),
  archiveUrl: z.string().max(500).optional().or(z.literal(''))
});
export const liveSchema = z.object({
  title: z.string().min(2).max(180),
  platform: z.string().max(40).default('TikTok'),
  url: z.string().max(500).optional().or(z.literal('')),
  embedUrl: z.string().max(500).optional().or(z.literal('')),
  status: z.enum(['live', 'scheduled', 'offline']).default('offline'),
  startsAt: z.string().max(30).nullable().optional(),
  thumbnail: z.string().max(500).optional().or(z.literal(''))
});
export const appearanceSchema = z.object({
  layout: z.enum(['impact', 'editorial', 'fight-night', 'neon-grid', 'magazine', 'minimal', 'arena', 'creator-hub']),
  theme: z.enum(['black-red', 'black-gold', 'black-orange', 'dark-blue-white', 'black-neon-green', 'purple-black', 'graphite-silver']),
  siteName: z.string().min(1).max(60).optional(),
  tagline: z.string().max(100).optional()
});
export const aiGenerateSchema = z.object({
  tool: z.enum(['tiktok-title', 'description', 'facebook-post', 'quote', 'poll', 'quiz', 'news', 'script', 'live-ideas']),
  topic: z.string().min(2).max(500),
  tone: z.string().max(40).default('dynamiczny'),
  language: z.enum(['pl', 'en']).default('pl')
});
