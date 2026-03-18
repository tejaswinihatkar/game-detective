'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, EmotionBadge, StanceBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StressProgressBar, SuspicionProgressBar } from '@/components/ui/ProgressBar';
import { TabContainer, Tab } from '@/components/ui/Tab';
import { Modal } from '@/components/ui/Modal';
import { Tutorial, TutorialButton } from '@/components/ui/Tutorial';
import type { GameStateContext, Suspect, Evidence, Message, Clue, Contradiction } from '@/lib/types';
import { generateId, calculateScore, canMakeFinalAccusation } from '@/lib/utils';
import { ashcroftGalleryCase } from '@/data/case';
import type { CaseData } from '@/data/case';

function buildGameStateFromCaseData(caseData: CaseData): GameStateContext {
  return {
    case: {
      id: caseData.id,
      title: caseData.title,
      summary: caseData.summary,
      location: caseData.location,
      date: caseData.date,
      victim: caseData.victim,
      crime: caseData.crime,
    },
    suspects: caseData.suspects.map((s) => ({
      ...s,
      hiddenSecret: '', // Never expose secrets to client
      currentStress: s.baselineStress,
      conversationHistory: [],
    })),
    evidence: caseData.evidence.map((e, index) => ({
      ...e,
      discoveryTurn: index < 3 ? 1 : null,
    })),
    clues: [],
    contradictions: [],
    currentTurn: 1,
    selectedSuspectId: caseData.suspects[0]?.id || 'suspect-1',
    gameState: 'playing',
  };
}

function buildInitialGameState(): GameStateContext {
  // Try to load dynamic case from sessionStorage
  if (typeof window !== 'undefined') {
    try {
      const stored = sessionStorage.getItem('ir-case-data');
      if (stored) {
        const caseData = JSON.parse(stored) as CaseData;
        return buildGameStateFromCaseData(caseData);
      }
    } catch {
      console.warn('Failed to load case from sessionStorage, using classic case');
    }
  }
  return buildGameStateFromCaseData(ashcroftGalleryCase);
}

export default function GamePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [gameState, setGameState] = useState<GameStateContext>(buildInitialGameState);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputText, setInputText] = useState('');
  const [selectedTab, setSelectedTab] = useState('notes');
  const [showAccusationModal, setShowAccusationModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState<'win' | 'loss' | null>(null);
  const [selectedAccusationSuspect, setSelectedAccusationSuspect] = useState<string | null>(null);
  const [showEvidencePanel, setShowEvidencePanel] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{
      id: "welcome-1",
      sender: "system",
      text: `Welcome, Detective. You're investigating: ${gameState.case.crime} at ${gameState.case.location}. Select a suspect and begin your interrogation.`,
      timestamp: Date.now()
    }]);
    setIsLoading(false);
    // Auto-show tutorial for first-time players
    const seen = localStorage.getItem('ir-tutorial-seen');
    if (!seen) {
      setTimeout(() => setShowTutorial(true), 600);
    }
  }, []);

  useEffect(() => {
    // Scroll within the chat messages container only, not the whole page
    const el = chatEndRef.current;
    if (el) {
      const container = el.closest('.overflow-y-auto');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }
  }, [messages]);

  const selectedSuspect = gameState.suspects.find(s => s.id === gameState.selectedSuspectId) || null;
  const canAccuse = canMakeFinalAccusation(gameState);
  const discoveredEvidence = gameState.evidence.filter(e => e.discoveryTurn !== null);

  const callInterrogateAPI = useCallback(async (
    suspect: Suspect,
    actionType: string,
    content: string,
    evidenceId?: string,
    quickActionType?: string
  ) => {
    const response = await fetch('/api/interrogate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        caseData: gameState.case,
        suspect,
        evidence: gameState.evidence,
        clues: gameState.clues,
        contradictions: gameState.contradictions,
        currentTurn: gameState.currentTurn,
        action: {
          type: actionType,
          suspectId: suspect.id,
          content,
          evidenceId,
          quickActionType,
        }
      })
    });

    if (!response.ok) {
      throw new Error('Interrogation failed');
    }

    return response.json();
  }, [gameState.case, gameState.evidence, gameState.clues, gameState.contradictions, gameState.currentTurn]);

  const processResponse = useCallback((result: {
    success: boolean;
    aiResponse?: {
      suspect_reply: string;
      emotion: string;
      stance: string;
      stress_change: number;
      suspicion_change: number;
    };
    updatedSuspect?: { currentStress: number; suspicionScore: number };
    newClue?: Clue | null;
    newContradiction?: Contradiction | null;
  }) => {
    if (!result.success || !result.aiResponse) return;

    const ai = result.aiResponse;

    // Add suspect response message
    const responseMsg: Message = {
      id: generateId('msg'),
      sender: 'suspect',
      text: ai.suspect_reply,
      timestamp: Date.now(),
      metadata: {
        emotion: ai.emotion as Message['metadata'] extends undefined ? never : NonNullable<Message['metadata']>['emotion'],
        stance: ai.stance as Message['metadata'] extends undefined ? never : NonNullable<Message['metadata']>['stance'],
      }
    };
    setMessages(prev => [...prev, responseMsg]);

    // Update game state
    setGameState(prev => {
      const newState = { ...prev };
      const suspectIndex = newState.suspects.findIndex(s => s.id === prev.selectedSuspectId);
      if (suspectIndex !== -1 && result.updatedSuspect) {
        newState.suspects = [...prev.suspects];
        newState.suspects[suspectIndex] = {
          ...prev.suspects[suspectIndex],
          currentStress: result.updatedSuspect.currentStress,
          suspicionScore: result.updatedSuspect.suspicionScore,
        };
      }

      if (result.newClue) {
        const exists = newState.clues.find(c => c.id === result.newClue!.id);
        if (!exists) {
          newState.clues = [...prev.clues, result.newClue];
        }
      }

      if (result.newContradiction) {
        const exists = newState.contradictions.find(c => c.id === result.newContradiction!.id);
        if (!exists) {
          newState.contradictions = [...prev.contradictions, result.newContradiction];
        }
      }

      newState.currentTurn = prev.currentTurn + 1;

      // Unlock hidden evidence at certain turns (index-based, works with any case)
      const hiddenEvidence = newState.evidence.filter(e => e.discoveryTurn === null);
      if (newState.currentTurn >= 4 && hiddenEvidence[0]) {
        newState.evidence = newState.evidence.map(e =>
          e.id === hiddenEvidence[0].id ? { ...e, discoveryTurn: newState.currentTurn } : e
        );
      }
      if (newState.currentTurn >= 6 && hiddenEvidence[1]) {
        newState.evidence = newState.evidence.map(e =>
          e.id === hiddenEvidence[1].id ? { ...e, discoveryTurn: newState.currentTurn } : e
        );
      }

      return newState;
    });

    // Notify about discoveries
    if (result.newClue) {
      setMessages(prev => [...prev, {
        id: generateId('sys'),
        sender: 'system',
        text: `New clue discovered: ${result.newClue!.title} — ${result.newClue!.description}`,
        timestamp: Date.now()
      }]);
    }
    if (result.newContradiction) {
      setMessages(prev => [...prev, {
        id: generateId('sys'),
        sender: 'system',
        text: `Contradiction found! ${result.newContradiction!.description}`,
        timestamp: Date.now()
      }]);
    }
  }, []);

  const handleSendMessage = async () => {
    if (!selectedSuspect || isProcessing || !inputText.trim()) return;

    const text = inputText.trim();
    setInputText('');

    const playerMsg: Message = {
      id: generateId('msg'),
      sender: 'player',
      text,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, playerMsg]);
    setIsProcessing(true);

    try {
      const result = await callInterrogateAPI(selectedSuspect, 'ask_question', text);
      processResponse(result);
    } catch {
      setMessages(prev => [...prev, {
        id: generateId('err'),
        sender: 'system',
        text: 'Error communicating with suspect. Please try again.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickAction = async (action: string) => {
    if (!selectedSuspect || isProcessing) return;

    const actionLabels: Record<string, string> = {
      timeline: "Tell me about your timeline that evening.",
      victim: `What was your relationship with ${gameState.case.victim}?`,
      motive: `What reason might you have had to commit this crime?`,
      pressure: "We have evidence that places you at the scene. Care to explain?",
    };

    const content = actionLabels[action] || `Question about ${action}`;
    const actionType = action === 'pressure' ? 'pressure' : 'quick_action';

    const playerMsg: Message = {
      id: generateId('msg'),
      sender: 'player',
      text: content,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, playerMsg]);
    setIsProcessing(true);

    try {
      const result = await callInterrogateAPI(
        selectedSuspect,
        actionType,
        content,
        undefined,
        action
      );
      processResponse(result);
    } catch {
      setMessages(prev => [...prev, {
        id: generateId('err'),
        sender: 'system',
        text: 'Error communicating with suspect. Please try again.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePresentEvidence = async (evidenceId: string) => {
    if (!selectedSuspect || isProcessing) return;
    setShowEvidencePanel(false);

    const evidence = gameState.evidence.find(e => e.id === evidenceId);
    if (!evidence) return;

    const content = `I'm showing you this evidence: ${evidence.title} — ${evidence.description}`;

    const playerMsg: Message = {
      id: generateId('msg'),
      sender: 'player',
      text: `*Presents evidence: ${evidence.title}*`,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, playerMsg]);
    setIsProcessing(true);

    try {
      const result = await callInterrogateAPI(
        selectedSuspect,
        'present_evidence',
        content,
        evidenceId
      );
      processResponse(result);
    } catch {
      setMessages(prev => [...prev, {
        id: generateId('err'),
        sender: 'system',
        text: 'Error communicating with suspect. Please try again.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAccusation = async () => {
    if (!selectedAccusationSuspect) return;
    setShowAccusationModal(false);
    setIsProcessing(true);

    try {
      const response = await fetch('/api/accuse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          suspectId: selectedAccusationSuspect,
          suspects: gameState.suspects,
          clues: gameState.clues,
          contradictions: gameState.contradictions,
          currentTurn: gameState.currentTurn,
        })
      });

      const result = await response.json();
      setResultMessage(result.message);

      if (result.isGuilty) {
        setShowResultModal('win');
      } else {
        setShowResultModal('loss');
      }
    } catch {
      setMessages(prev => [...prev, {
        id: generateId('err'),
        sender: 'system',
        text: 'Error processing accusation. Please try again.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuspectSelect = (suspectId: string) => {
    setGameState(prev => ({ ...prev, selectedSuspectId: suspectId }));
    setMessages(prev => [...prev, {
      id: generateId('sys'),
      sender: 'system',
      text: `Now interrogating: ${gameState.suspects.find(s => s.id === suspectId)?.name}`,
      timestamp: Date.now()
    }]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <LoadingSpinner size="lg" color="amber" text="Loading case file..." fullPage />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-amber-900/20 rounded-full flex items-center justify-center border border-amber-700/30">
                <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Interrogation Room</h1>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400">{gameState.case.title}</span>
                  <span className="text-gray-700">|</span>
                  <span className="text-amber-500 font-mono">Turn {gameState.currentTurn}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {canAccuse && (
                <Button
                  onClick={() => setShowAccusationModal(true)}
                  variant="danger"
                  size="sm"
                  className="animate-pulse"
                >
                  Make Final Accusation
                </Button>
              )}
              {!canAccuse && (
                <div className="hidden md:block text-right text-xs text-gray-500">
                  <p>Need: {Math.max(0, 3 - gameState.clues.length)} clues or {Math.max(0, 2 - gameState.contradictions.length)} contradictions</p>
                </div>
              )}
              <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
                Quit
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Tutorial */}
      <Tutorial
        isOpen={showTutorial}
        onClose={() => {
          setShowTutorial(false);
          localStorage.setItem('ir-tutorial-seen', '1');
        }}
      />
      <TutorialButton onClick={() => setShowTutorial(true)} />

      {/* Main Game Area */}
      <div className="flex-1 max-w-[1600px] mx-auto w-full px-4 py-4 md:overflow-hidden overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:h-[calc(100vh-72px)]">

          {/* Left Panel - Suspects & Evidence */}
          <div className="md:col-span-3 space-y-4 md:overflow-y-auto md:scrollbar-thin pr-1">
            <div data-tutorial="suspects-panel">
            <Card className="p-4 bg-gray-900/80 rounded-lg">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Suspects</h2>
              <div className="space-y-2">
                {gameState.suspects.map((suspect) => (
                  <div
                    key={suspect.id}
                    onClick={() => handleSuspectSelect(suspect.id)}
                    className={`cursor-pointer p-3 rounded-lg border transition-all ${
                      gameState.selectedSuspectId === suspect.id
                        ? "bg-amber-900/20 border-amber-700/50 shadow-lg shadow-amber-900/10"
                        : "bg-gray-800/50 border-gray-700/50 hover:border-gray-600"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h3 className="font-medium text-sm text-gray-100">{suspect.name}</h3>
                        <p className="text-xs text-gray-500">{suspect.role}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-gray-300 text-xs font-bold">
                        {suspect.name.charAt(0)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <StressProgressBar value={suspect.currentStress} />
                      <SuspicionProgressBar value={suspect.suspicionScore} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            </div>

            <div data-tutorial="evidence-panel">
            <Card className="p-4 bg-gray-900/80 rounded-lg">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Evidence ({discoveredEvidence.length}/{gameState.evidence.length})
              </h2>
              <div className="space-y-2">
                {gameState.evidence.map((evidence) => (
                  <div
                    key={evidence.id}
                    className={`p-2 rounded border text-xs ${
                      evidence.discoveryTurn !== null
                        ? "bg-gray-800/50 border-gray-700 text-gray-300"
                        : "bg-gray-800/20 border-gray-800 text-gray-600"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-medium">{evidence.discoveryTurn !== null ? evidence.title : "???"}</span>
                      {evidence.discoveryTurn !== null && (
                        <span className="text-green-500 text-[10px]">found</span>
                      )}
                    </div>
                    {evidence.discoveryTurn !== null && (
                      <p className="text-gray-500 line-clamp-2">{evidence.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
            </div>
          </div>

          {/* Center Panel - Chat */}
          <div className="md:col-span-6 flex flex-col md:h-full" data-tutorial="chat-area">
            <Card className="md:flex-1 flex flex-col bg-gray-900/80 overflow-hidden rounded-lg h-[70vh] md:h-auto">
              {/* Chat Header */}
              <div className="p-3 border-b border-gray-800 bg-gray-950/50 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">
                    {selectedSuspect?.name || "Select a suspect"}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {selectedSuspect?.role || "—"}
                  </p>
                </div>
                {selectedSuspect && (
                  <div className="flex gap-2 text-xs">
                    <Badge color="amber">Stress: {selectedSuspect.currentStress}%</Badge>
                    <Badge color="blue">Suspicion: {selectedSuspect.suspicionScore}%</Badge>
                  </div>
                )}
              </div>

              {/* Chat Messages */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 scrollbar-thin">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.sender === 'player' ? 'justify-end' :
                      msg.sender === 'system' ? 'justify-center' :
                      'justify-start'
                    }`}
                  >
                    {msg.sender === 'system' ? (
                      <div className="px-3 py-1.5 bg-gray-800/50 rounded-full text-xs text-gray-400 border border-gray-700/50">
                        {msg.text}
                      </div>
                    ) : (
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                          msg.sender === 'player'
                            ? 'bg-amber-900/30 border border-amber-800/50 text-amber-100 rounded-br-sm'
                            : 'bg-gray-800/60 border border-gray-700/50 text-gray-100 rounded-bl-sm'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-xs opacity-70">
                            {msg.sender === 'player' ? 'Detective' : selectedSuspect?.name || 'Suspect'}
                          </span>
                          {msg.metadata?.emotion && (
                            <EmotionBadge emotion={msg.metadata.emotion} />
                          )}
                          {msg.metadata?.stance && (
                            <StanceBadge stance={msg.metadata.stance} />
                          )}
                        </div>
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                    )}
                  </div>
                ))}

                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-gray-800/60 border border-gray-700/50 rounded-2xl rounded-bl-sm px-4 py-3">
                      <LoadingSpinner size="sm" text="Suspect is thinking..." />
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Evidence Selection */}
              {showEvidencePanel && (
                <div className="p-3 border-t border-gray-800 bg-gray-900/80">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Present Evidence</p>
                    <button onClick={() => setShowEvidencePanel(false)} className="text-xs text-gray-500 hover:text-gray-300">Cancel</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {discoveredEvidence.map((ev) => (
                      <button
                        key={ev.id}
                        onClick={() => handlePresentEvidence(ev.id)}
                        disabled={isProcessing}
                        className="p-2 bg-gray-800 hover:bg-gray-700 rounded border border-gray-700 text-left transition-colors disabled:opacity-50"
                      >
                        <p className="text-xs font-medium text-gray-200">{ev.title}</p>
                        <p className="text-[10px] text-gray-500 line-clamp-1">{ev.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="p-3 border-t border-gray-800 bg-gray-950/50">
                {selectedSuspect ? (
                  <>
                    <div className="flex flex-wrap gap-1.5 mb-2" data-tutorial="quick-actions">
                      {[
                        { id: 'timeline', label: 'Timeline', icon: '📅' },
                        { id: 'victim', label: 'Victim', icon: '👤' },
                        { id: 'motive', label: 'Motive', icon: '🎯' },
                        { id: 'pressure', label: 'Pressure', icon: '⚡' },
                      ].map((action) => (
                        <button
                          key={action.id}
                          onClick={() => handleQuickAction(action.id)}
                          disabled={isProcessing}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded text-xs text-gray-300 transition-colors border border-gray-700/50"
                        >
                          <span>{action.icon}</span>
                          <span>{action.label}</span>
                        </button>
                      ))}
                      <button
                        onClick={() => setShowEvidencePanel(!showEvidencePanel)}
                        disabled={isProcessing || discoveredEvidence.length === 0}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-900/30 hover:bg-amber-900/50 disabled:opacity-50 disabled:cursor-not-allowed rounded text-xs text-amber-200 transition-colors border border-amber-800/50"
                      >
                        <span>📦</span>
                        <span>Evidence</span>
                      </button>
                    </div>
                    <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2" data-tutorial="chat-input">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Ask a question..."
                        disabled={isProcessing}
                        className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 disabled:opacity-50"
                        maxLength={500}
                      />
                      <Button
                        type="submit"
                        disabled={isProcessing || !inputText.trim()}
                        variant="primary"
                        size="sm"
                      >
                        {isProcessing ? '...' : 'Send'}
                      </Button>
                    </form>
                  </>
                ) : (
                  <p className="text-center text-sm text-gray-500 py-2">Select a suspect to begin</p>
                )}
              </div>
            </Card>
          </div>

          {/* Right Panel - Case Notes */}
          <div className="md:col-span-3 space-y-4 md:overflow-y-auto md:scrollbar-thin pr-1" data-tutorial="notes-panel">
            <Card className="p-4 bg-gray-900/80 rounded-lg">
              <TabContainer>
                <Tab active={selectedTab === 'notes'} onClick={() => setSelectedTab('notes')} label="Notes" />
                <Tab active={selectedTab === 'clues'} onClick={() => setSelectedTab('clues')} label="Clues" count={gameState.clues.length} />
                <Tab active={selectedTab === 'contradictions'} onClick={() => setSelectedTab('contradictions')} label="Contra." count={gameState.contradictions.length} />
              </TabContainer>

              {selectedTab === 'notes' && (
                <div className="space-y-3">
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700/50 text-xs">
                    <h3 className="font-semibold text-gray-300 mb-1">Case Summary</h3>
                    <p className="text-gray-500 leading-relaxed">{gameState.case.summary}</p>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700/50 text-xs">
                    <h3 className="font-semibold text-gray-300 mb-2">Case Info</h3>
                    <div className="space-y-1 text-gray-500">
                      <p><span className="text-gray-600">Victim:</span> {gameState.case.victim}</p>
                      <p><span className="text-gray-600">Crime:</span> {gameState.case.crime}</p>
                      <p><span className="text-gray-600">Location:</span> {gameState.case.location}</p>
                      <p><span className="text-gray-600">Date:</span> {gameState.case.date}</p>
                    </div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded border border-gray-700/50 text-xs">
                    <h3 className="font-semibold text-gray-300 mb-2">Progress</h3>
                    <div className="space-y-1.5">
                      <div className="flex justify-between"><span className="text-gray-600">Turns</span><span className="text-gray-300 font-mono">{gameState.currentTurn}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Clues</span><span className="text-green-400 font-mono">{gameState.clues.length}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Contradictions</span><span className="text-red-400 font-mono">{gameState.contradictions.length}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Score</span><span className="text-amber-400 font-mono">{calculateScore(gameState)}</span></div>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'clues' && (
                <div className="space-y-2">
                  {gameState.clues.length === 0 ? (
                    <div className="text-center py-6 text-gray-600 text-xs">
                      <p>No clues discovered yet.</p>
                      <p className="mt-1">Question suspects and present evidence.</p>
                    </div>
                  ) : (
                    gameState.clues.map((clue) => (
                      <div key={clue.id} className="bg-green-900/10 p-3 rounded border border-green-800/30 text-xs">
                        <div className="flex justify-between mb-1">
                          <h4 className="font-medium text-green-300">{clue.title}</h4>
                          <span className="text-green-600 text-[10px]">Turn {clue.discoveryTurn}</span>
                        </div>
                        <p className="text-green-200/60">{clue.description}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {selectedTab === 'contradictions' && (
                <div className="space-y-2">
                  {gameState.contradictions.length === 0 ? (
                    <div className="text-center py-6 text-gray-600 text-xs">
                      <p>No contradictions found yet.</p>
                      <p className="mt-1">Look for inconsistencies in suspect stories.</p>
                    </div>
                  ) : (
                    gameState.contradictions.map((c) => (
                      <div key={c.id} className="bg-red-900/10 p-3 rounded border border-red-800/30 text-xs">
                        <div className="flex justify-between mb-1">
                          <h4 className="font-medium text-red-300">Contradiction</h4>
                          <span className="text-red-600 text-[10px]">Turn {c.turnDiscovered}</span>
                        </div>
                        <p className="text-red-200/60">{c.description}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </Card>

            <Card className="p-4 bg-gray-900/80 rounded-lg">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Tips</h3>
              <ul className="space-y-1.5 text-[11px] text-gray-600">
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 mt-0.5">•</span>
                  Pressure suspects to reveal contradictions
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 mt-0.5">•</span>
                  Present evidence to increase stress
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 mt-0.5">•</span>
                  Track contradictions to build your case
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-600 mt-0.5">•</span>
                  Accusation unlocks at 3 clues or 2 contradictions
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>

      {/* Accusation Modal */}
      {showAccusationModal && (
        <Modal isOpen={showAccusationModal} onClose={() => setShowAccusationModal(false)} title="Final Accusation" size="sm">
          <div className="space-y-4">
            <p className="text-sm text-gray-400">Choose the guilty suspect. This decision is final.</p>
            <div className="space-y-2">
              {gameState.suspects.map((suspect) => (
                <div
                  key={suspect.id}
                  onClick={() => setSelectedAccusationSuspect(suspect.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedAccusationSuspect === suspect.id
                      ? "bg-amber-900/30 border-amber-500"
                      : "bg-gray-800/50 border-gray-700 hover:border-gray-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-sm text-gray-200">{suspect.name}</span>
                      <p className="text-xs text-gray-500">{suspect.role}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedAccusationSuspect === suspect.id ? 'border-amber-500' : 'border-gray-600'
                    }`}>
                      {selectedAccusationSuspect === suspect.id && (
                        <div className="w-2 h-2 bg-amber-500 rounded-full" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={() => setShowAccusationModal(false)} variant="secondary" className="flex-1" size="sm">
                Cancel
              </Button>
              <Button
                onClick={handleAccusation}
                variant="danger"
                className="flex-1"
                size="sm"
                disabled={!selectedAccusationSuspect || isProcessing}
              >
                Accuse
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Result Modal */}
      {showResultModal && (
        <Modal
          isOpen={!!showResultModal}
          onClose={() => {}}
          title={showResultModal === 'win' ? 'CASE SOLVED' : 'CASE FAILED'}
          size="sm"
        >
          <div className="text-center space-y-4">
            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
              showResultModal === 'win' ? 'bg-green-900/30' : 'bg-red-900/30'
            }`}>
              {showResultModal === 'win' ? (
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>

            <p className={`text-sm ${showResultModal === 'win' ? 'text-green-300' : 'text-red-300'}`}>
              {resultMessage}
            </p>

            <div className="bg-gray-800/50 rounded-lg p-3 text-xs space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">Clues Found</span><span className="text-gray-300">{gameState.clues.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Contradictions</span><span className="text-gray-300">{gameState.contradictions.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Turns Used</span><span className="text-gray-300">{gameState.currentTurn}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Final Score</span><span className="text-amber-400 font-bold">{calculateScore(gameState)}</span></div>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => router.push('/')} variant="secondary" className="flex-1" size="sm">
                Main Menu
              </Button>
              <Button onClick={() => window.location.reload()} variant="primary" className="flex-1" size="sm">
                Play Again
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
