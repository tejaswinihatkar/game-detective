import { NextResponse } from "next/server";
import { createGameEngine } from "@/lib/game-engine";
import type { InterrogationAction } from "@/lib/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();

    const { caseData, suspect, evidence, clues, contradictions, currentTurn, action } = body;

    if (!caseData || !action || !suspect) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Reconstruct game state for the engine
    const initialState = {
      case: caseData,
      suspects: [suspect],
      evidence: evidence || [],
      clues: clues || [],
      contradictions: contradictions || [],
      currentTurn: currentTurn || 1,
      selectedSuspectId: suspect.id,
      gameState: "playing" as const,
    };

    const engine = createGameEngine(initialState);

    const interrogationAction: InterrogationAction = {
      type: action.type,
      suspectId: suspect.id,
      content: action.content,
      evidenceId: action.evidenceId,
      quickActionType: action.quickActionType,
    };

    const result = await engine.processInterrogation(interrogationAction);

    return NextResponse.json(result, { status: 200 });
  } catch (error: unknown) {
    console.error("Interrogate API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An error occurred during interrogation",
      },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: true,
    message: "Interrogate API is running",
    mode: process.env.USE_MOCK_AI === "true" ? "mock" : (process.env.GROQ_API_KEY ? "live" : "mock"),
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  });
}
