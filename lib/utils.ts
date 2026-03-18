// utils.ts - Utility functions for the Interrogation Room game

import {
  GameStateContext,
  Suspect,
  Evidence,
  Clue,
  Contradiction,
} from "./types";

// Generate unique IDs
export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Calculate stress change based on action type and current state
export function calculateStressChange(
  actionType: string,
  currentStress: number,
  isGuilty: boolean,
  evidencePresented: boolean = false,
): number {
  let change = 0;

  switch (actionType) {
    case "pressure":
      change = 5;
      break;
    case "present_evidence":
      change = evidencePresented ? 8 : 3;
      break;
    case "quick_action":
      change = 2;
      break;
    case "ask_question":
      change = 1;
      break;
    default:
      change = 0;
  }

  // Guilty suspects tend to stress more under pressure
  if (isGuilty && change > 0) {
    change = Math.min(change + 3, 20);
  }

  // Stress plateaus at high levels
  if (currentStress >= 80 && change > 0) {
    change = Math.floor(change / 2);
  }

  return change;
}

// Calculate suspicion change based on stance and evidence
export function calculateSuspicionChange(
  stance: string,
  isGuilty: boolean,
  hasContradiction: boolean,
  evidencePresented: boolean = false,
): number {
  let change = 0;

  switch (stance) {
    case "evasive":
      change = 3;
      break;
    case "defensive":
      change = 2;
      break;
    case "lying":
      change = 5;
      break;
    case "confessing":
      change = -3;
      break;
    default:
      change = 0;
  }

  // Guilty suspects increase suspicion more
  if (isGuilty) {
    change = Math.max(change, 2);
  }

  // Evidence presented increases suspicion
  if (evidencePresented) {
    change += 2;
  }

  // Contradictions significantly increase suspicion
  if (hasContradiction) {
    change += 4;
  }

  return change;
}

// Determine if a contradiction should be found based on player's evidence vs suspect's story
export function shouldFindContradiction(
  playerEvidence: Evidence[],
  suspect: Suspect,
  questionTopic: string,
): boolean {
  // Check if player has evidence that contradicts suspect's alibi or motives
  for (const evidence of playerEvidence) {
    const evidenceText = (
      evidence.title +
      " " +
      evidence.description +
      " " +
      evidence.significance
    ).toLowerCase();
    const suspectAlibiLower = suspect.alibi.toLowerCase();
    const suspectSecretLower = suspect.hiddenSecret.toLowerCase();

    // Look for direct contradictions
    if (
      questionTopic.includes("alibi") &&
      suspectAlibiLower.includes("where") &&
      evidenceText.includes("clock")
    ) {
      return true;
    }

    if (
      questionTopic.includes("motive") &&
      evidenceText.includes("debt") &&
      suspect.motive.includes("financial")
    ) {
      return true;
    }
  }

  return false;
}

// Check if game rules allow final accusation
export function canMakeFinalAccusation(state: GameStateContext): boolean {
  const cluesCount = state.clues.length;
  const contradictionsCount = state.contradictions.length;
  const turnCount = state.currentTurn;

  // Unlock conditions: 2 contradictions OR 3 clues OR 10 turns
  return contradictionsCount >= 2 || cluesCount >= 3 || turnCount >= 10;
}

// Evaluate final accusation
export function evaluateFinalAccusation(
  accusedSuspectId: string,
  state: GameStateContext,
): {
  isGuilty: boolean;
  message: string;
  details: {
    evidenceCount: number;
    contradictionCount: number;
    cluesCount: number;
    turnCount: number;
  };
} {
  const accusedSuspect = state.suspects.find((s) => s.id === accusedSuspectId);
  const cluesCount = state.clues.length;
  const contradictionsCount = state.contradictions.length;
  const turnCount = state.currentTurn;

  if (!accusedSuspect) {
    return {
      isGuilty: false,
      message: "Invalid suspect selected for accusation.",
      details: {
        evidenceCount: 0,
        contradictionCount: 0,
        cluesCount: 0,
        turnCount: 0,
      },
    };
  }

  const isGuilty = accusedSuspect.isGuilty;
  const details = {
    evidenceCount: 0,
    contradictionCount: contradictionsCount,
    cluesCount: cluesCount,
    turnCount: turnCount,
  };

  if (isGuilty) {
    return {
      isGuilty: true,
      message: `You've solved the case! ${accusedSuspect.name} is the culprit behind the Ashcroft Gallery Theft. Your investigation uncovered ${cluesCount} clues and ${contradictionsCount} contradictions.`,
      details,
    };
  } else {
    return {
      isGuilty: false,
      message: `You've made the wrong accusation. ${accusedSuspect.name} is innocent. The real culprit remains at large, and your career as a detective has ended in failure.`,
      details,
    };
  }
}

// Get emotion color based on emotion type
export function getEmotionColor(emotion: string): string {
  const colors: Record<string, string> = {
    calm: "bg-gray-700",
    guarded: "bg-blue-700",
    nervous: "bg-yellow-700",
    angry: "bg-red-700",
    shaken: "bg-purple-700",
  };
  return colors[emotion] || "bg-gray-700";
}

// Get emotion text color
export function getEmotionTextColor(emotion: string): string {
  const colors: Record<string, string> = {
    calm: "text-gray-300",
    guarded: "text-blue-300",
    nervous: "text-yellow-300",
    angry: "text-red-300",
    shaken: "text-purple-300",
  };
  return colors[emotion] || "text-gray-300";
}

// Get stance color
export function getStanceColor(stance: string): string {
  const colors: Record<string, string> = {
    cooperative: "bg-green-700",
    evasive: "bg-yellow-700",
    defensive: "bg-orange-700",
    lying: "bg-red-700",
    confessing: "bg-blue-700",
  };
  return colors[stance] || "bg-gray-700";
}

// Get truthfulness color
export function getTruthfulnessColor(truthfulness: string): string {
  const colors: Record<string, string> = {
    truth: "bg-green-700",
    partial_truth: "bg-yellow-700",
    lie: "bg-red-700",
  };
  return colors[truthfulness] || "bg-gray-700";
}

// Format timestamp
export function formatTurnNumber(turn: number): string {
  return `Turn ${turn}`;
}

// Check if stress is critically high
export function isStressCritical(stress: number): boolean {
  return stress >= 90;
}

// Check if stress is elevated
export function isStressElevated(stress: number): boolean {
  return stress >= 50;
}

// Get stress level indicator
export function getStressLevelIndicator(
  stress: number,
): "low" | "medium" | "high" | "critical" {
  if (stress < 30) return "low";
  if (stress < 60) return "medium";
  if (stress < 90) return "high";
  return "critical";
}

// Generate quick actions based on context
export function getQuickActions(
  suspect: Suspect | null,
): Array<{
  id: string;
  label: string;
  icon: string;
  description: string;
  actionType: string;
}> {
  const actions = [
    {
      id: "timeline",
      label: "Timeline",
      icon: "📅",
      description: "Ask about their whereabouts",
      actionType: "timeline",
    },
    {
      id: "victim",
      label: "Victim",
      icon: "👤",
      description: "Inquire about the victim",
      actionType: "victim",
    },
    {
      id: "motive",
      label: "Motive",
      icon: "🎯",
      description: "Explore potential reasons",
      actionType: "motive",
    },
    {
      id: "pressure",
      label: "Pressure",
      icon: "⚖️",
      description: "Apply psychological pressure",
      actionType: "pressure",
    },
  ];

  return actions;
}

// Calculate game score
export function calculateScore(state: GameStateContext): number {
  let score = 0;

  // Base score for turns
  score += state.currentTurn * 10;

  // Bonus for clues
  score += state.clues.length * 20;

  // Bonus for contradictions
  score += state.contradictions.length * 30;

  // Bonus for stress levels on guilty suspect
  const guiltySuspect = state.suspects.find((s) => s.isGuilty);
  if (guiltySuspect && isStressCritical(guiltySuspect.currentStress)) {
    score += 100;
  } else if (guiltySuspect && isStressElevated(guiltySuspect.currentStress)) {
    score += 50;
  }

  return score;
}

// Format stress bar value
export function formatStressBar(stress: number): string {
  return `w-[${Math.min(stress, 100)}%]`;
}

// Format suspicion bar value
export function formatSuspicionBar(suspicion: number): string {
  return `w-[${Math.min(suspicion, 100)}%]`;
}

// Validate case data structure
export function validateCaseData(caseData: any): boolean {
  return (
    caseData &&
    caseData.id &&
    caseData.title &&
    caseData.summary &&
    caseData.location &&
    caseData.date &&
    caseData.victim &&
    caseData.crime &&
    Array.isArray(caseData.suspects) &&
    caseData.suspects.length === 3
  );
}

// Debounce function for input handling
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}

// Copy text to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Get timestamp string
export function getTimestamp(): string {
  return new Date().toISOString();
}

// Scroll to bottom of element
export function scrollToBottom(element: HTMLElement | null): void {
  if (element) {
    element.scrollTop = element.scrollHeight;
  }
}

// Check if response is valid AI response
export function isValidAIResponse(response: any): boolean {
  return (
    response &&
    typeof response.suspect_reply === "string" &&
    typeof response.emotion === "string" &&
    typeof response.stance === "string"
  );
}

// Generate case update message
export function generateCaseUpdateMessage(
  action: string,
  suspectName: string,
  result: string,
): string {
  const actionVerbs = {
    question: "answered",
    quick_action: "responded to",
    present_evidence: "reacted to the evidence",
    pressure: "cracked under pressure",
  };

  return `${suspectName} ${actionVerbs[action as keyof typeof actionVerbs] || "responded"}: ${result}`;
}

// Get clue discovery message
export function getClueDiscoveryMessage(clue: Clue, turn: number): string {
  return `Turn ${turn}: New clue discovered - ${clue.title}`;
}

// Get contradiction discovery message
export function getContradictionDiscoveryMessage(
  contradiction: Contradiction,
  turn: number,
): string {
  return `Turn ${turn}: Contradiction found! ${contradiction.description}`;
}

// Get stress change message
export function getStressChangeMessage(
  suspectName: string,
  change: number,
  currentStress: number,
): string {
  const direction = change > 0 ? "increased" : "decreased";
  const magnitude = Math.abs(change);

  if (currentStress >= 90) {
    return `${suspectName} is visibly shaken (stress: ${currentStress})`;
  }

  if (currentStress >= 60) {
    return `${suspectName} looks uncomfortable (stress: ${currentStress})`;
  }

  if (currentStress >= 30) {
    return `${suspectName} maintains composure (stress: ${currentStress})`;
  }

  return `${suspectName} seems relaxed (stress: ${currentStress})`;
}

// Get final accusation eligibility message
export function getAccusationEligibilityMessage(
  canAccuse: boolean,
  state: GameStateContext,
): string {
  if (canAccuse) {
    const reasons = [];
    if (state.contradictions.length >= 2) reasons.push("2+ contradictions");
    if (state.clues.length >= 3) reasons.push("3+ clues");
    if (state.currentTurn >= 10) reasons.push("10+ turns");
    return `Final accusation unlocked: ${reasons.join(", ")}`;
  }

  const missing = [];
  if (state.contradictions.length < 2) missing.push("contradictions");
  if (state.clues.length < 3) missing.push("clues");
  if (state.currentTurn < 10) missing.push("turns");
  return `Unlock final accusation: ${missing.join(", ")}`;
}
