import { z } from "zod";

export const solaceStructuredResponseSchema = z.object({
  reflection: z.string().min(1).max(3000),
  phase: z.enum([
    "entry",
    "clarify",
    "miracle",
    "scaling",
    "exception",
    "next_step",
    "crisis",
  ]),
  current_scale: z.number().int().min(0).max(10),
  target_state: z.string().min(1).max(200),
  identified_strengths: z.array(z.string().min(1).max(200)).max(5),
  exceptions: z.array(z.string().min(1).max(200)).max(5),
  next_steps: z.array(z.string().min(1).max(200)).max(5),
  risk_level: z.enum(["low", "moderate", "high", "crisis"]),
  show_crisis_screen: z.boolean(),
});

export type SolaceStructuredResponse = z.infer<
  typeof solaceStructuredResponseSchema
>;
