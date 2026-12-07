import { z } from 'zod';

// One schema per write route. The route keeps its own business rules; these are
// the shape, type and length rules that used to be hand-rolled in each handler.

const emailish = z
    .string()
    .trim()
    .max(120)
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'valid email required');

const honeypot = z.string().max(200).optional();

export const contactSchema = z.object({
    name: z.string().trim().min(1, 'name required').max(80),
    email: emailish,
    message: z.string().trim().min(1, 'message required').max(2000),
    website: honeypot,
});

export const commentSchema = z.object({
    name: z.string().trim().max(50).optional(),
    body: z.string().trim().min(1, 'comment required').max(1000),
    parent_id: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).nullish(),
    website: honeypot,
});

export const loginSchema = z.object({
    password: z.string().min(1).max(200),
});

export const setupSchema = z.object({
    token: z.string().trim().min(1).max(200),
    password: z.string().min(8).max(200),
});

export const changePasswordSchema = z.object({
    current: z.string().min(1).max(200),
    next: z.string().min(8).max(200),
});

export const postSchema = z.object({
    body: z.string().trim().min(1, 'body required').max(4000),
    topic: z.string().trim().max(40).optional(),
    tags: z.string().max(300).optional(),
    image: z.string().max(200).optional(),
});

export const projectSchema = z.object({
    title: z.string().trim().min(1, 'title required').max(120),
    status: z.string().trim().max(40).optional(),
    detail: z.string().max(2000).optional(),
    points: z.string().max(2000).optional(),
    stack: z.string().max(300).optional(),
    image: z.string().max(200).optional(),
    alt: z.string().max(200).optional(),
});

export const siteSchema = z.object({
    skills: z
        .array(
            z.object({
                category: z.string().trim().max(40),
                skills: z
                    .array(z.object({ name: z.string().trim().max(40), status: z.enum(['used', 'learning', 'pending']).optional() }))
                    .max(30),
            }),
        )
        .max(12)
        .optional(),
    experience: z.array(z.string().trim().max(400)).max(20).optional(),
});

export const trackSchema = z.object({
    path: z.string().max(80),
});

// Explicit desired state, not a toggle: replaying the same request leaves the
// same result instead of flipping the row back.
export const likeSchema = z.object({
    liked: z.boolean(),
});

export const saveSchema = z.object({
    saved: z.boolean(),
});
