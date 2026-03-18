// Types.ts - Core type definitions for Interrogation Room game

// Game State Types
export type GameState = 'title' | 'playing' | 'final_accusation' | 'game_over';
export type Emotion = 'calm' | 'guarded' | 'nervous' | 'angry' | 'shaken';
export type Stance = 'cooperative' | 'evasive' | 'defensive' | 'lying' | 'confessing';
export type Truthfulness = 'truth' | 'partial_truth' | 'lie';

// Evidence Types
export interface Evidence {
  id: string;
  title: string;
  description: string;
  significance: string;
  discoveryTurn: number | null;
}

// Case Types
export interface CaseSummary {
  id: string;
  title: string;
  summary: string;
  location: string;
  date: string;
  victim: string;
  crime: string;
}

// Suspect Types
export interface Suspect {
  id: string;
  name: string;
  role: string;
  personality: string;
  motive: string;
  alibi: string;
  hiddenSecret: string;
  truthTopics: string[];
  lieTopics: string[];
  baselineStress: number;
  currentStress: number;
  suspicionScore: number;
  isGuilty: boolean;
  conversationHistory: ConversationTurn[];
}

// Conversation Types
export interface ConversationTurn {
  id: string;
  turnNumber: number;
  actionType: 'question' | 'quick_action' | 'present_evidence' | 'pressure';
  playerInput: string;
  aiResponse: AIResponse;
  evidencePresented?: Evidence[];
}

// Clue Types
export interface Clue {
  id: string;
  title: string;
  description: string;
  discoveryTurn: number;
}

// Contradiction Types
export interface Contradiction {
  id: string;
  description: string;
  turnDiscovered: number;
  relatedClues: string[];
}

// Game Engine Types
export interface GameStateContext {
  case: CaseSummary;
  suspects: Suspect[];
  evidence: Evidence[];
  clues: Clue[];
  contradictions: Contradiction[];
  currentTurn: number;
  selectedSuspectId: string | null;
  gameState: GameState;
  finalAccusation?: {
    suspectId: string;
    evidence: string[];
  };
}

// AI Response Types (snake_case to match Groq JSON output)
export interface AIResponse {
  suspect_reply: string;
  emotion: Emotion;
  stance: Stance;
  truthfulness: Truthfulness;
  contradiction_found: boolean | null;
  contradiction_id: string | null;
  contradiction_note: string;
  new_clue_unlocked: { id: string; title: string; description: string } | null;
  relationship_change: number;
  stress_change: number;
  suspicion_change: number;
  case_update_note: string;
  suggested_next_actions: string[];
}

// Action Types
export interface InterrogationAction {
  type: 'ask_question' | 'quick_action' | 'present_evidence' | 'pressure';
  suspectId: string;
  content: string;
  evidenceId?: string;
  quickActionType?: 'timeline' | 'victim' | 'motive' | 'pressure';
}

// API Request/Response Types
export interface InterrogateRequest {
  case: CaseSummary;
  suspect: Suspect;
  evidence: Evidence[];
  clues: Clue[];
  contradictions: Contradiction[];
  currentTurn: number;
  history: ConversationTurn[];
  action: InterrogationAction;
}

export interface InterrogateResponse {
  success: boolean;
  message?: string;
  aiResponse?: AIResponse;
  updatedSuspect?: {
    currentStress: number;
    suspicionScore: number;
  };
  newClue?: Clue | null;
  newContradiction?: Contradiction | null;
}

export interface AccuseRequest {
  caseId: string;
  suspectId: string;
  evidence: string[];
  clues: Clue[];
  contradictions: Contradiction[];
  currentTurn: number;
}

export interface AccuseResponse {
  success: boolean;
  isGuilty: boolean;
  message: string;
  details: {
    evidenceCount: number;
    contradictionCount: number;
    cluesCount: number;
    turnCount: number;
  };
}

// Chat Message Type (for UI)
export interface Message {
  id: string;
  sender: 'player' | 'suspect' | 'system';
  text: string;
  timestamp: number;
  metadata?: {
    emotion?: Emotion;
    stance?: Stance;
    truthfulness?: Truthfulness;
  };
}

// Quick Action Types
export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  description: string;
  actionType: 'timeline' | 'victim' | 'motive' | 'pressure';
}
