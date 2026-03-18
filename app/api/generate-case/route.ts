// app/api/generate-case/route.ts - Generate a new case using Groq LLM

import { NextResponse } from "next/server";
import { getGroqClient, GROQ_MODEL, GROQ_API_KEY } from "@/lib/groq-client";
import { safeParseCaseData } from "@/lib/schema";

const DIFFICULTY_INSTRUCTIONS: Record<string, string> = {
  easy: `DIFFICULTY: EASY (Rookie)
- Make the guilty suspect's behavior more obviously suspicious
- Keep alibis relatively simple with clear holes
- Evidence should more directly point to the guilty party
- Innocent suspects' secrets should be clearly unrelated to the main crime
- Contradictions should be easier to spot when evidence is presented
- The motive should be straightforward and understandable`,

  medium: `DIFFICULTY: MEDIUM (Detective)
- Include convincing red herrings that point to innocent suspects
- Alibis should be detailed and require careful cross-referencing to break
- Some evidence should be ambiguous, pointing to multiple suspects
- Innocent suspects should have secrets that could be mistaken for guilt
- Contradictions should require combining evidence with interrogation
- Multiple suspects should have plausible motives`,

  hard: `DIFFICULTY: HARD (Mastermind)
- The guilty suspect should appear the LEAST suspicious initially
- Create elaborate alibis that are internally consistent but verifiably false
- Red herrings should be deeply convincing — innocent suspects should look very guilty
- Evidence should point in contradictory directions, requiring deduction
- The guilty party should have the lowest baseline stress (cool under pressure)
- Contradictions should be subtle and only emerge under sustained interrogation
- Layer the conspiracy: the guilty party may have used others unwittingly`,
};

const CASE_GENERATION_PROMPT = `You are a mystery game designer who creates intricate detective cases. Generate a complete, high-quality detective case for an interrogation game.

OUTPUT: Return ONLY valid JSON matching this exact schema (no markdown, no explanation, no code fences):

{
  "id": "case-<kebab-case-id>",
  "title": "The <Case Title>",
  "summary": "2-3 sentence overview of the crime that sets the scene atmospherically",
  "location": "Where the crime took place",
  "date": "Month Day, Year",
  "victim": "Full name of the victim",
  "crime": "Brief description of what happened",
  "suspects": [
    {
      "id": "suspect-1",
      "name": "Full Name",
      "role": "Their job/relationship to crime",
      "personality": "3-4 specific personality traits that affect how they respond under interrogation",
      "motive": "Why they might have done it — make it personal and specific",
      "alibi": "Their claimed whereabouts during the crime — should be detailed enough to investigate",
      "hiddenSecret": "What they are actually hiding (only the guilty one committed the crime, but innocents have their own secrets)",
      "truthTopics": ["topic1", "topic2", "topic3"],
      "lieTopics": ["topic1", "topic2", "topic3"],
      "baselineStress": 25,
      "suspicionScore": 10,
      "isGuilty": false
    },
    { "id": "suspect-2", "...same structure..." },
    { "id": "suspect-3", "...same structure..." }
  ],
  "evidence": [
    { "id": "evidence-1", "title": "Evidence Title", "description": "What was found — be specific and forensic", "significance": "Why it matters to the investigation" },
    { "id": "evidence-2", "..." },
    { "id": "evidence-3", "..." },
    { "id": "evidence-4", "..." },
    { "id": "evidence-5", "..." }
  ],
  "contradictions": [
    { "id": "contradiction-1", "description": "What doesn't add up — be specific about the logical inconsistency", "relatedEvidence": ["evidence-1"] },
    { "id": "contradiction-2", "..." },
    { "id": "contradiction-3", "..." }
  ]
}

RULES:
- Exactly 3 suspects, exactly 1 guilty (isGuilty: true), 2 innocent (isGuilty: false)
- Exactly 5 evidence items, exactly 3 contradictions
- Each suspect MUST have a believable, detailed alibi and a personal motive
- Innocent suspects should hide real secrets (affairs, debts, minor crimes, embarrassments) — not just be blank
- truthTopics: subjects they answer honestly about (3+ items)
- lieTopics: subjects they deflect or lie about (3+ items)
- Contradictions MUST reference real evidence IDs and logically expose inconsistencies
- baselineStress: 15-45 (guilty suspect can be low if cool under pressure)
- suspicionScore: 5-25
- Evidence should interlock: some points to guilty, some are red herrings, some are ambiguous
- Give each suspect a distinct voice and personality that makes interrogation interesting
- The case should be solvable through careful questioning and evidence analysis`;

export async function POST(request: Request): Promise<NextResponse> {
  if (!GROQ_API_KEY) {
    return NextResponse.json(
      { success: false, error: "No API key configured. Cannot generate cases." },
      { status: 503 }
    );
  }

  const client = getGroqClient();
  if (!client) {
    return NextResponse.json(
      { success: false, error: "Failed to initialize AI client." },
      { status: 500 }
    );
  }

  let theme = "";
  let difficulty = "medium";
  try {
    const body = await request.json();
    theme = body.theme || "";
    difficulty = body.difficulty || "medium";
  } catch {
    // No body is fine
  }

  const difficultyGuide = DIFFICULTY_INSTRUCTIONS[difficulty] || DIFFICULTY_INSTRUCTIONS.medium;

  const userMessage = theme
    ? `Generate a detective case based on this concept:\n\n"${theme}"\n\nBe creative, atmospheric, and stay true to the setting described. Give the suspects vivid personalities.\n\n${difficultyGuide}`
    : `Generate a creative and unique detective case. Pick an interesting crime type and an evocative setting. Surprise me with something original.\n\n${difficultyGuide}`;

  // Attempt generation with one retry on parse failure
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const completion = await client.chat.completions.create({
        messages: [
          { role: "system", content: CASE_GENERATION_PROMPT },
          { role: "user", content: attempt === 0
            ? userMessage
            : `The previous JSON was invalid. Please regenerate the case as valid JSON only. No markdown fences, no explanation — raw JSON only. ${userMessage}`
          },
        ],
        model: GROQ_MODEL,
        temperature: 0.9,
        max_tokens: 4000,
      });

      const content = completion.choices[0]?.message?.content || "";
      const caseData = safeParseCaseData(content);

      if (caseData) {
        return NextResponse.json({ success: true, caseData });
      }

      console.warn(`Case generation attempt ${attempt + 1} failed validation, ${attempt === 0 ? 'retrying...' : 'giving up'}`);
    } catch (error) {
      console.error(`Case generation attempt ${attempt + 1} error:`, error);
      if (attempt === 1) {
        return NextResponse.json(
          { success: false, error: "Failed to generate case. Please try again." },
          { status: 500 }
        );
      }
    }
  }

  return NextResponse.json(
    { success: false, error: "Could not generate a valid case after 2 attempts. Please try again." },
    { status: 500 }
  );
}

export async function GET() {
  const hasKey = !!GROQ_API_KEY;
  return NextResponse.json({
    success: true,
    message: "Case generation endpoint",
    mode: hasKey ? "live" : "no-api-key",
    model: hasKey ? GROQ_MODEL : null,
  });
}
