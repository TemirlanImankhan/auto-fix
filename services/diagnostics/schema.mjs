import { z } from "zod";

export const explanationInput = z.object({
  hypothesis: z.string().min(1).max(200),
  recommendation: z.string().min(1).max(1500),
  score: z.number().min(0).max(1),
  symptoms: z.array(z.string().max(120)).max(30),
  codes: z.array(z.string().regex(/^[PBCU][0-3][0-9A-F]{3}$/i)).max(10),
});
export const explanationOutput = z.object({
  summary: z.string().min(1).max(2000),
  checks: z.array(z.string().min(1).max(500)).min(1).max(5),
}).strict();
export const recallInput = z.object({
  make: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(100),
  year: z.number().int().min(1900).max(2100),
});
export const recallOutput = z.array(z.object({
  campaign: z.string().max(80),
  component: z.string().max(300),
  summary: z.string().max(6000),
  remedy: z.string().max(6000),
})).max(100);
