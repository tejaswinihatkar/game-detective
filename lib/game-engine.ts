// game-engine.ts - Core game logic and state management

import type {
  GameStateContext,
  Suspect,
  Evidence,
  Clue,
  Contradiction,
  InterrogationAction,
  AIResponse,
  ConversationTurn,
} from "./types";
import {
  canMakeFinalAccusation,
  evaluateFinalAccusation,
  isStressCritical,
  isStressElevated,
} from "./utils";
import { interrogateSuspect } from "./ai";
import type { CaseData } from "./schema";
import { ashcroftGalleryCase } from "@/data/case";

export class GameEngine {
  private state: GameStateContext;

  constructor(initialState: GameStateContext) {
    this.state = initialState;
  }

  public getState(): GameStateContext {
    return this.state;
  }

  public static initializeGame(caseData?: CaseData): GameStateContext {
    const data = caseData || ashcroftGalleryCase;

    const suspects: Suspect[] = data.suspects.map((suspect) => ({
      ...suspect,
      currentStress: suspect.baselineStress,
      conversationHistory: [],
    }));

    return {
      case: {
        id: data.id,
        title: data.title,
        summary: data.summary,
        location: data.location,
        date: data.date,
        victim: data.victim,
        crime: data.crime,
      },
      suspects,
      evidence: data.evidence.map((e, index) => ({
        ...e,
        discoveryTurn: index < 3 ? 1 : null,
      })),
      clues: [],
      contradictions: [],
      currentTurn: 1,
      selectedSuspectId: suspects[0].id,
      gameState: "playing",
    };
  }

  public selectSuspect(suspectId: string): boolean {
    const suspect = this.state.suspects.find((s) => s.id === suspectId);
    if (!suspect) return false;
    this.state.selectedSuspectId = suspectId;
    return true;
  }

  private addClue(clue: { id: string; title: string; description: string }): void {
    if (this.state.clues.find((c) => c.id === clue.id)) return;
    this.state.clues.push({
      ...clue,
      discoveryTurn: this.state.currentTurn,
    });
  }

  private addContradiction(contradiction: Omit<Contradiction, 'turnDiscovered'>): void {
    if (this.state.contradictions.find((c) => c.id === contradiction.id)) return;
    this.state.contradictions.push({
      ...contradiction,
      turnDiscovered: this.state.currentTurn,
    });
  }

  private updateSuspect(suspectId: string, aiResponse: AIResponse, playerInput: string, actionType: string): void {
    const suspectIndex = this.state.suspects.findIndex((s) => s.id === suspectId);
    if (suspectIndex === -1) return;

    const suspect = this.state.suspects[suspectIndex];

    suspect.currentStress = Math.max(0, Math.min(100, suspect.currentStress + aiResponse.stress_change));
    suspect.suspicionScore = Math.max(0, Math.min(100, suspect.suspicionScore + aiResponse.suspicion_change));

    const turn: ConversationTurn = {
      id: `turn-${this.state.currentTurn}-${suspectId}`,
      turnNumber: this.state.currentTurn,
      actionType: actionType as ConversationTurn['actionType'],
      playerInput,
      aiResponse,
    };

    suspect.conversationHistory.push(turn);
    this.state.suspects[suspectIndex] = suspect;
  }

  public async processInterrogation(action: InterrogationAction): Promise<{
    success: boolean;
    message: string;
    aiResponse?: AIResponse;
    updatedSuspect?: { currentStress: number; suspicionScore: number };
    newClue?: Clue | null;
    newContradiction?: Contradiction | null;
  }> {
    const suspect = this.state.suspects.find((s) => s.id === action.suspectId);
    if (!suspect) {
      return { success: false, message: "Invalid suspect selected" };
    }

    const request = {
      case: this.state.case,
      suspect,
      evidence: this.state.evidence.filter(e => e.discoveryTurn !== null),
      clues: this.state.clues,
      contradictions: this.state.contradictions,
      currentTurn: this.state.currentTurn,
      history: suspect.conversationHistory,
      action,
    };

    try {
      const aiResponse = await interrogateSuspect(request);

      this.updateSuspect(action.suspectId, aiResponse, action.content, action.type);

      let newClue: Clue | null = null;
      if (aiResponse.new_clue_unlocked) {
        this.addClue(aiResponse.new_clue_unlocked);
        newClue = {
          ...aiResponse.new_clue_unlocked,
          discoveryTurn: this.state.currentTurn,
        };
      }

      let newContradiction: Contradiction | null = null;
      if (aiResponse.contradiction_found && aiResponse.contradiction_id) {
        const contradiction = {
          id: aiResponse.contradiction_id,
          description: aiResponse.contradiction_note,
          relatedClues: [],
        };
        this.addContradiction(contradiction);
        newContradiction = {
          ...contradiction,
          turnDiscovered: this.state.currentTurn,
        };
      }

      // Unlock hidden evidence at certain turns (index-based, works with any case)
      const hiddenEvidence = this.state.evidence.filter(e => e.discoveryTurn === null);
      if (this.state.currentTurn === 4 && hiddenEvidence[0]) {
        hiddenEvidence[0].discoveryTurn = this.state.currentTurn;
      }
      if (this.state.currentTurn === 6 && hiddenEvidence[1]) {
        hiddenEvidence[1].discoveryTurn = this.state.currentTurn;
      }

      this.state.currentTurn++;

      if (canMakeFinalAccusation(this.state)) {
        this.state.gameState = "final_accusation";
      }

      const updatedSuspect = this.state.suspects.find(s => s.id === action.suspectId);

      return {
        success: true,
        message: aiResponse.case_update_note,
        aiResponse,
        updatedSuspect: updatedSuspect ? {
          currentStress: updatedSuspect.currentStress,
          suspicionScore: updatedSuspect.suspicionScore,
        } : undefined,
        newClue,
        newContradiction,
      };
    } catch (error) {
      console.error("Interrogation error:", error);
      return { success: false, message: "An error occurred during interrogation" };
    }
  }

  public makeFinalAccusation(suspectId: string): {
    success: boolean;
    isGuilty: boolean;
    message: string;
    details: { evidenceCount: number; contradictionCount: number; cluesCount: number; turnCount: number };
  } {
    this.state.gameState = "game_over";
    this.state.finalAccusation = { suspectId, evidence: [] };
    const result = evaluateFinalAccusation(suspectId, this.state);
    return { success: true, ...result };
  }

  public getScore(): number {
    let score = 0;
    score += this.state.currentTurn * 10;
    score += this.state.clues.length * 20;
    score += this.state.contradictions.length * 30;

    const guiltySuspect = this.state.suspects.find((s) => s.isGuilty);
    if (guiltySuspect) {
      if (isStressCritical(guiltySuspect.currentStress)) score += 100;
      else if (isStressElevated(guiltySuspect.currentStress)) score += 50;
    }
    return score;
  }
}

export function createGameEngine(initialState?: GameStateContext) {
  if (initialState) return new GameEngine(initialState);
  return new GameEngine(GameEngine.initializeGame());
}
