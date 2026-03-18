'use client';

import { useState, useEffect, useCallback } from 'react';

export interface TutorialStep {
  target: string;
  title: string;
  description: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

export const GAME_TUTORIAL_STEPS: TutorialStep[] = [
  {
    target: 'suspects-panel',
    title: '🕵️ Suspects',
    description: 'Three suspects — one is guilty. Click any name to switch interrogation targets. Watch stress and suspicion rise as you apply pressure.',
    side: 'right',
  },
  {
    target: 'evidence-panel',
    title: '🔍 Evidence',
    description: 'Evidence unlocks as the case progresses. Present it directly to a suspect to spike their stress and expose cracks in their story.',
    side: 'right',
  },
  {
    target: 'chat-area',
    title: '💬 Interrogation Room',
    description: 'All conversations happen here. Each response shows emotional cues — look for CALM, NERVOUS, ANGRY, or SHAKEN. Stance shifts (LYING, CONFESSING) are key tells.',
    side: 'left',
  },
  {
    target: 'quick-actions',
    title: '⚡ Quick Actions',
    description: 'Targeted questions at a tap. Timeline probes alibis. Victim explores relationships. Motive digs into motives. Pressure applies psychological stress to push for a break.',
    side: 'top',
  },
  {
    target: 'chat-input',
    title: '✍️ Ask Anything',
    description: 'Type your own questions here. The AI suspect responds in-character. Look for contradictions — if their story doesn\'t add up, you\'ll find it here.',
    side: 'top',
  },
  {
    target: 'notes-panel',
    title: '📋 Case Notes',
    description: 'Clues and contradictions are tracked here automatically. Find 3 clues OR 2 contradictions to unlock the Final Accusation. Choose wisely — a wrong accusation closes the case.',
    side: 'left',
  },
];

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TutorialProps {
  isOpen: boolean;
  onClose: () => void;
  steps?: TutorialStep[];
}

export function Tutorial({ isOpen, onClose, steps = GAME_TUTORIAL_STEPS }: TutorialProps) {
  const [step, setStep] = useState(0);
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState<React.CSSProperties>({});

  const TOOLTIP_W = 300;
  const TOOLTIP_H = 200;
  const GAP = 16;
  const PAD = 10;

  const computePositions = useCallback((stepIndex: number) => {
    const target = steps[stepIndex].target;
    const el = document.querySelector<HTMLElement>(`[data-tutorial="${target}"]`);
    if (!el) {
      setSpotlight(null);
      setTooltipPos({ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' });
      return;
    }

    const r = el.getBoundingClientRect();
    const rect: SpotlightRect = {
      top: r.top - PAD,
      left: r.left - PAD,
      width: r.width + PAD * 2,
      height: r.height + PAD * 2,
    };
    setSpotlight(rect);

    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const side = steps[stepIndex].side;

    const clampTop = (t: number) => Math.max(12, Math.min(t, vh - TOOLTIP_H - 12));
    const clampLeft = (l: number) => Math.max(12, Math.min(l, vw - TOOLTIP_W - 12));

    let pos: React.CSSProperties = {};

    if (side === 'right' || (!side && rect.left + rect.width + GAP + TOOLTIP_W < vw)) {
      pos = { top: clampTop(rect.top), left: clampLeft(rect.left + rect.width + GAP) };
    } else if (side === 'left' || (!side && rect.left - GAP - TOOLTIP_W > 0)) {
      pos = { top: clampTop(rect.top), left: clampLeft(rect.left - GAP - TOOLTIP_W) };
    } else if (side === 'top' || (!side && rect.top - GAP - TOOLTIP_H > 0)) {
      pos = { top: clampTop(rect.top - GAP - TOOLTIP_H), left: clampLeft(rect.left) };
    } else {
      pos = { top: clampTop(rect.top + rect.height + GAP), left: clampLeft(rect.left) };
    }

    setTooltipPos(pos);
  }, [steps, PAD, GAP, TOOLTIP_H, TOOLTIP_W]);

  useEffect(() => {
    if (!isOpen) return;
    setStep(0);
    const timer = setTimeout(() => computePositions(0), 80);
    return () => clearTimeout(timer);
  }, [isOpen, computePositions]);

  useEffect(() => {
    if (!isOpen) return;
    computePositions(step);
  }, [step, isOpen, computePositions]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (step < steps.length - 1) setStep(s => s + 1);
        else onClose();
      }
      if (e.key === 'ArrowLeft' && step > 0) setStep(s => s - 1);
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, step, steps.length, onClose]);

  if (!isOpen) return null;

  const currentStep = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Game Tutorial">
      {/* Click blocker — fills the screen but passes nothing through */}
      <div className="absolute inset-0" />

      {/* Spotlight box — the large box-shadow creates the dark vignette */}
      {spotlight && (
        <div
          className="absolute pointer-events-none rounded-xl"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.82)',
            border: '2px solid rgba(245,158,11,0.7)',
            transition: 'top 0.3s ease, left 0.3s ease, width 0.3s ease, height 0.3s ease',
            zIndex: 1,
          }}
        >
          {/* Amber corner glow */}
          <div className="absolute inset-0 rounded-xl" style={{
            boxShadow: 'inset 0 0 20px rgba(245,158,11,0.12), 0 0 30px rgba(245,158,11,0.15)',
          }} />
        </div>
      )}

      {/* Tooltip card */}
      <div
        className="absolute z-10 pointer-events-auto"
        style={{ width: TOOLTIP_W, ...tooltipPos }}
      >
        <div className="bg-gray-900 border border-amber-700/60 rounded-xl shadow-2xl shadow-black/70 overflow-hidden">
          {/* Header bar */}
          <div className="px-4 pt-3 pb-2 border-b border-gray-800/80 flex items-center justify-between">
            <div className="flex gap-1.5 items-center">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === step
                      ? 'w-5 h-1.5 bg-amber-500'
                      : i < step
                      ? 'w-1.5 h-1.5 bg-amber-800'
                      : 'w-1.5 h-1.5 bg-gray-700'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={onClose}
              className="text-[10px] text-gray-500 hover:text-gray-300 uppercase tracking-wider transition-colors"
            >
              Skip
            </button>
          </div>

          {/* Content */}
          <div className="px-4 py-3">
            <h3 className="text-sm font-bold text-amber-400 mb-1.5">{currentStep.title}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">{currentStep.description}</p>
          </div>

          {/* Footer */}
          <div className="px-4 pb-3 flex items-center justify-between">
            <button
              onClick={() => setStep(s => s - 1)}
              disabled={step === 0}
              className="text-xs text-gray-500 hover:text-gray-300 disabled:opacity-0 transition-colors"
            >
              ← Back
            </button>
            <span className="text-[10px] text-gray-600 font-mono">{step + 1}/{steps.length}</span>
            <button
              onClick={isLast ? onClose : () => setStep(s => s + 1)}
              className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 active:bg-amber-800 text-white text-xs rounded-lg font-semibold transition-colors"
            >
              {isLast ? 'Got it!' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Floating trigger button shown in bottom-right corner */
export function TutorialButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title="Open Tutorial"
      className="fixed bottom-5 right-5 z-50 w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700 border border-gray-600 hover:border-amber-600/60 text-gray-400 hover:text-amber-400 shadow-lg shadow-black/40 transition-all duration-200 flex items-center justify-center text-sm font-bold"
    >
      ?
    </button>
  );
}
