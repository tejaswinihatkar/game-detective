// ai.ts - Groq AI integration with mock fallback support

import { InterrogateRequest, AIResponse } from "./types";
import { safeParseAIResponse } from "./schema";
import { generateFallbackResponse } from "./fallback-ai";
import { getGroqClient, GROQ_MODEL, GROQ_API_KEY, USE_MOCK_AI } from "./groq-client";

// System prompt for suspect behavior
function buildSystemPrompt(suspect: InterrogateRequest["suspect"]): string {
  return `You are playing a suspect being interrogated in a detective investigation game.

CHARACTER:
- Name: ${suspect.name}
- Role: ${suspect.role}
- Personality: ${suspect.personality}
- Motive: ${suspect.motive}
- Alibi: ${suspect.alibi}
- Hidden Secret: ${suspect.hiddenSecret}
- Is Guilty: ${suspect.isGuilty ? "YES" : "NO"}
- Truth Topics (answer honestly): ${suspect.truthTopics.join(", ")}
- Lie Topics (evade or lie): ${suspect.lieTopics.join(", ")}
- Current Stress Level: ${suspect.currentStress}/100

RULES:
1. Stay in character at all times.
2. Keep replies concise (1-3 sentences).
3. Never reveal metadata, game mechanics, or that you are an AI.
4. React authentically to questions, pressure, and evidence.
5. Show emotional progression as stress increases.
6. If guilty and stress is very high (>80), you may start slipping up.
7. If innocent, maintain composure but show frustration under pressure.
8. Output ONLY valid JSON, no other text.

BEHAVIOR:
- Normal questions: Answer truthfully for truth topics, deflect/lie for lie topics.
- Pressure: Become defensive, show stress increase.
- Evidence presentation: React with surprise or defensiveness depending on guilt.
- Accusations: Deny unless overwhelming evidence and very high stress.

OUTPUT FORMAT (JSON only):
{
  "suspect_reply": "your in-character response",
  "emotion": "calm" | "guarded" | "nervous" | "angry" | "shaken",
  "stance": "cooperative" | "evasive" | "defensive" | "lying" | "confessing",
  "truthfulness": "truth" | "partial_truth" | "lie",
  "contradiction_found": false,
  "contradiction_id": null,
  "contradiction_note": "",
  "new_clue_unlocked": null,
  "relationship_change": 0,
  "stress_change": 5,
  "suspicion_change": 0,
  "case_update_note": "brief note about what happened",
  "suggested_next_actions": ["suggestion 1", "suggestion 2"]
}`;
}

// Format the user message with context
function buildUserMessage(request: InterrogateRequest): string {
  const { case: caseData, evidence, contradictions, history, action, currentTurn } = request;

  const historyText = history.length === 0
    ? "No prior conversation."
    : history.slice(-5).map(h =>
        `Turn ${h.turnNumber}: Player asked "${h.playerInput}" → Suspect replied "${h.aiResponse?.suspect_reply || "..."}"`
      ).join("\n");

  const evidenceText = evidence.filter(e => e.discoveryTurn !== null)
    .map(e => `- ${e.title}: ${e.description}`).join("\n") || "None yet.";

  const contradictionText = contradictions.length === 0
    ? "None found."
    : contradictions.map(c => `- ${c.description}`).join("\n");

  let actionLabel = "";
  switch (action.type) {
    case "ask_question": actionLabel = "Free Question"; break;
    case "quick_action": actionLabel = `Quick Action (${action.quickActionType})`; break;
    case "present_evidence": actionLabel = "Evidence Presentation"; break;
    case "pressure": actionLabel = "Psychological Pressure"; break;
  }

  return `CASE: ${caseData.title}
LOCATION: ${caseData.location} | DATE: ${caseData.date}
VICTIM: ${caseData.victim} | CRIME: ${caseData.crime}

DISCOVERED EVIDENCE:
${evidenceText}

KNOWN CONTRADICTIONS:
${contradictionText}

RECENT CONVERSATION:
${historyText}

CURRENT ACTION (Turn ${currentTurn}):
Type: ${actionLabel}
Player says: "${action.content}"
${action.evidenceId ? `Evidence ID: ${action.evidenceId}` : ""}

Respond in JSON only.`;
}

// Main function to interrogate a suspect
export async function interrogateSuspect(request: InterrogateRequest): Promise<AIResponse> {
  const suspectContext = {
    name: request.suspect.name,
    role: request.suspect.role,
    alibi: request.suspect.alibi,
    motive: request.suspect.motive,
    personality: request.suspect.personality,
  };

  // Use mock mode if no API key or explicitly set
  if (!GROQ_API_KEY || USE_MOCK_AI) {
    return generateFallbackResponse(
      request.action.type,
      request.action.content,
      request.suspect.currentStress,
      request.suspect.isGuilty,
      !!request.action.evidenceId,
      request.currentTurn,
      suspectContext
    );
  }

  try {
    const client = getGroqClient();
    if (!client) {
      return generateFallbackResponse(
        request.action.type,
        request.action.content,
        request.suspect.currentStress,
        request.suspect.isGuilty,
        !!request.action.evidenceId,
        request.currentTurn,
        suspectContext
      );
    }

    const chatCompletion = await client.chat.completions.create({
      messages: [
        { role: "system", content: buildSystemPrompt(request.suspect) },
        { role: "user", content: buildUserMessage(request) },
      ],
      model: GROQ_MODEL,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = chatCompletion.choices[0]?.message?.content || "";
    const parsedResponse = safeParseAIResponse(content);

    if (parsedResponse) {
      return parsedResponse;
    }

    console.warn("AI response parsing failed, using fallback");
    return generateFallbackResponse(
      request.action.type,
      request.action.content,
      request.suspect.currentStress,
      request.suspect.isGuilty,
      !!request.action.evidenceId,
      request.currentTurn,
      suspectContext
    );
  } catch (error) {
    console.error("Groq API error:", error);
    return generateFallbackResponse(
      request.action.type,
      request.action.content,
      request.suspect.currentStress,
      request.suspect.isGuilty,
      !!request.action.evidenceId,
      request.currentTurn,
      suspectContext
    );
  }
}

export function isAiEnabled(): boolean {
  return !!GROQ_API_KEY && !USE_MOCK_AI;
}

export function getAiModelInfo(): { model: string; mode: "live" | "mock" } {
  if (isAiEnabled()) return { model: GROQ_MODEL, mode: "live" };
  return { model: "mock", mode: "mock" };
}
