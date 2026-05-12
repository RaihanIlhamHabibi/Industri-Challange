import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const todoSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(5000).optional().nullable(),
  completed: z.boolean().optional(),
  category_id: z.number().int().positive().optional().nullable(),
  priority: z.enum(["high", "medium", "low"]).optional(),
  due_date: z.string().datetime().optional().nullable(),
});

