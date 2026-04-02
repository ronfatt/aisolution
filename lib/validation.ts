import { z } from "zod";

export const authPayloadSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Use at least 8 characters."),
  preferred_name: z.string().min(2).max(80).optional(),
});

export const onboardingPayloadSchema = z.object({
  preferred_name: z.string().min(2).max(80),
  current_challenges: z.string().min(20).max(1200),
  goals: z.string().min(20).max(1200),
  support_preferences: z.array(z.string()).max(6),
  coping_strategies: z.array(z.string()).max(6),
  stressors: z.array(z.string()).max(6),
  baseline_scale: z.number().int().min(0).max(10),
  support_scale: z.number().int().min(0).max(10),
  emergency_contact_name: z.string().max(120).optional().or(z.literal("")),
  emergency_contact_phone: z.string().max(40).optional().or(z.literal("")),
  disclaimer_accepted: z.literal(true),
});

export const chatPayloadSchema = z.object({
  sessionId: z.string().uuid().optional(),
  message: z.string().min(1).max(3000),
});

export const checkInPayloadSchema = z.object({
  mood_score: z.number().int().min(0).max(10),
  stress_score: z.number().int().min(0).max(10),
  energy_score: z.number().int().min(0).max(10),
  wins: z.string().max(400).optional().or(z.literal("")),
  notes: z.string().max(800).optional().or(z.literal("")),
  next_step: z.string().max(240).optional().or(z.literal("")),
});

export const coachBookingPayloadSchema = z.object({
  preferred_day: z.string().min(2).max(80),
  preferred_time: z.string().min(2).max(80),
  timezone: z.string().min(2).max(80),
  contact_preference: z.string().min(2).max(80),
  context_notes: z.string().max(1200).optional().or(z.literal("")),
});

export const actionPlanUpdatePayloadSchema = z.object({
  status: z.enum(["suggested", "active", "completed", "skipped"]),
});

export const riskFlagUpdatePayloadSchema = z.object({
  status: z.enum(["open", "reviewed", "escalated"]),
});
