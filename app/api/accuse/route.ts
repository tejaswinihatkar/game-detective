import { NextResponse } from "next/server";
import { createGameEngine } from "@/lib/game-engine";
import type { GameStateContext } from "@/lib/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const { suspectId, suspects, clues, contradictions, currentTurn } = body;

    if (!suspectId) {
      return NextResponse.json(
        { success: false, message: "Missing suspectId" },
        { status: 400 }
      );
    }

    // Build game state from client data (supports dynamic cases)
    if (suspects && Array.isArray(suspects)) {
      const initialState: GameStateContext = {
        case: { id: '', title: '', summary: '', location: '', date: '', victim: '', crime: '' },
        suspects,
        evidence: [],
        clues: clues || [],
        contradictions: contradictions || [],
        currentTurn: currentTurn || 1,
        selectedSuspectId: suspectId,
        gameState: 'playing',
      };
      const engine = createGameEngine(initialState);
      const result = engine.makeFinalAccusation(suspectId);

      return NextResponse.json({
        success: true,
        isGuilty: result.isGuilty,
        message: result.message,
        details: result.details,
      });
    }

    // Fallback: use hardcoded case (backward compat)
    const engine = createGameEngine();
    const result = engine.makeFinalAccusation(suspectId);

    return NextResponse.json({
      success: true,
      isGuilty: result.isGuilty,
      message: result.message,
      details: result.details,
    });
  } catch (error: unknown) {
    console.error("Accuse API error:", error);
    return NextResponse.json(
      { success: false, message: "An error occurred during final accusation" },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: true,
    message: "Accuse API is running",
  });
}
