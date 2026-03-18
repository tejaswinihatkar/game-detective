// schema.ts - Zod validation schemas for AI responses and case data

import { z } from 'zod';

// AI Response Schema - matches the expected JSON structure from Groq
export const AIResponseSchema = z.object({
  suspect_reply: z.string().min(1).max(1000),
  emotion: z.enum(['calm', 'guarded', 'nervous', 'angry', 'shaken']),
  stance: z.enum(['cooperative', 'evasive', 'defensive', 'lying', 'confessing']),
  truthfulness: z.enum(['truth', 'partial_truth', 'lie']),
  contradiction_found: z.boolean().nullable().default(false),
  contradiction_id: z.string().nullable().default(null),
  contradiction_note: z.string().max(500).default(""),
  new_clue_unlocked: z
    .object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
    })
    .nullable()
    .default(null),
  relationship_change: z.number().int().min(-10).max(10).default(0),
  stress_change: z.number().int().min(-20).max(20).default(0),
  suspicion_change: z.number().int().min(-10).max(10).default(0),
  case_update_note: z.string().max(500).default(""),
  suggested_next_actions: z.array(z.string()).default([]),
});

// Utility function to safely parse AI responses
export function safeParseAIResponse(jsonString: string) {
  try {
    let cleaned = jsonString.trim();
    // Extract JSON from possible surrounding text/markdown
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }
    const parsed = JSON.parse(cleaned);
    const result = AIResponseSchema.safeParse(parsed);
    if (result.success) {
      return result.data;
    }
    console.warn("AI response validation failed:", result.error.issues);
    return null;
  } catch {
    return null;
  }
}

// ── CaseData Schema (for LLM-generated cases) ──

const SuspectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  personality: z.string().min(1),
  motive: z.string().min(1),
  alibi: z.string().min(1),
  hiddenSecret: z.string().min(1),
  truthTopics: z.array(z.string().min(1)).min(2),
  lieTopics: z.array(z.string().min(1)).min(2),
  baselineStress: z.number().int().min(10).max(50),
  suspicionScore: z.number().int().min(0).max(30),
  isGuilty: z.boolean(),
});

const EvidenceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  significance: z.string().min(1),
});

const ContradictionSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  relatedEvidence: z.array(z.string()).min(1),
});

export const CaseDataSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(10),
  location: z.string().min(1),
  date: z.string().min(1),
  victim: z.string().min(1),
  crime: z.string().min(1),
  suspects: z.array(SuspectSchema).length(3),
  evidence: z.array(EvidenceSchema).length(5),
  contradictions: z.array(ContradictionSchema).length(3),
}).refine(
  (data) => data.suspects.filter(s => s.isGuilty).length === 1,
  { message: "Exactly one suspect must be guilty" }
);

export type CaseData = z.infer<typeof CaseDataSchema>;

export function safeParseCaseData(jsonString: string): CaseData | null {
  try {
    let cleaned = jsonString.trim();
    // Extract JSON from possible surrounding text/markdown
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }
    const parsed = JSON.parse(cleaned);
    const result = CaseDataSchema.safeParse(parsed);
    if (result.success) {
      return result.data;
    }
    console.warn("CaseData validation failed:", result.error.issues);
    return null;
  } catch (e) {
    console.warn("CaseData JSON parse failed:", e);
    return null;
  }
}
