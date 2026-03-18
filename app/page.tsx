// app/page.tsx - Dynamic case gallery with AI-generated mysteries
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ashcroftGalleryCase } from '@/data/case';
import type { CaseData } from '@/data/case';
import {
  caseTemplates,
  CRIME_CATEGORIES,
  DIFFICULTY_CONFIG,
  getRandomTemplate,
  type CaseTemplate,
  type CrimeCategory,
} from '@/data/case-templates';

type Mode = 'gallery' | 'generating' | 'preview' | 'custom' | 'error';

// ─── Icon Components ───
function CaseIcon({ icon, className = '' }: { icon: CaseTemplate['icon']; className?: string }) {
  const base = `w-6 h-6 ${className}`;
  const props = { className: base, fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24', strokeWidth: 1.5 };

  switch (icon) {
    case 'skull':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2C6.477 2 2 6.477 2 12c0 3.5 1.8 6.5 4.5 8.25V22h3v-1h5v1h3v-1.75C20.2 18.5 22 15.5 22 12c0-5.523-4.477-10-10-10zM8.5 13a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm7 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" /></svg>;
    case 'gem':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2 9l4-5h12l4 5-10 13L2 9zm0 0h20M12 22L6 4m6 18L18 4m-8 5l2-5m0 0l2 5" /></svg>;
    case 'eye':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
    case 'banknote':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>;
    case 'flame':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" /></svg>;
    case 'ghost':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2a8 8 0 00-8 8v12l3-3 2 2 3-3 3 3 2-2 3 3V10a8 8 0 00-8-8zM9 11a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2z" /></svg>;
    case 'mask':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" /></svg>;
    case 'dagger':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2l2 7h-4l2-7zm-1 7v10m2-10v10m-4 0h6m-7 3h8" /></svg>;
    case 'briefcase':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" /></svg>;
    case 'ship':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v6m0 0l-3-3m3 3l3-3M3.75 18h16.5M5.25 15.75l1.5-9h10.5l1.5 9m-13.5 0h13.5m-13.5 0L3 21m15.75-5.25L21 21" /></svg>;
    case 'microscope':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" /></svg>;
    case 'clock':
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
    default:
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
  }
}

function DifficultyStars({ difficulty }: { difficulty: CaseTemplate['difficulty'] }) {
  const config = DIFFICULTY_CONFIG[difficulty];
  return (
    <div className="flex items-center gap-1" title={config.description}>
      {[1, 2, 3].map((i) => (
        <svg
          key={i}
          className={`w-3 h-3 ${i <= config.stars ? config.color : 'text-gray-700'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className={`text-[10px] ml-1 ${config.color} uppercase tracking-wider font-semibold`}>{config.label}</span>
    </div>
  );
}

// ─── Generating Messages ───
const GENERATING_MESSAGES = [
  'Crafting the crime scene...',
  'Creating suspect profiles...',
  'Planting the evidence...',
  'Building alibis...',
  'Hiding contradictions...',
  'Setting the stage...',
];

function GeneratingAnimation({ template, customTheme }: { template: CaseTemplate | null; customTheme: string }) {
  const [msgIndex, setMsgIndex] = useState(0);

  // Rotate messages
  useState(() => {
    const interval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % GENERATING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  });

  return (
    <Card className="p-12 bg-gray-900/60 border-gray-800 rounded-xl">
      <div className="text-center space-y-8">
        {/* Animated pulse ring */}
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-full bg-amber-500/10 animate-ping" />
          <div className="absolute inset-2 rounded-full bg-amber-500/5 animate-pulse" />
          <div className="relative w-24 h-24 rounded-full bg-gray-800 border-2 border-amber-700/40 flex items-center justify-center">
            {template ? (
              <CaseIcon icon={template.icon} className={`w-10 h-10 ${template.accentColor}`} />
            ) : (
              <svg className="w-10 h-10 text-amber-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {template ? template.title : 'Generating Your Case'}
          </h2>
          <p className="text-gray-400 mb-1">
            {template
              ? template.tagline
              : customTheme
                ? `Theme: "${customTheme}"`
                : 'Creating a unique mystery for you...'}
          </p>
          <p className="text-amber-500/80 text-sm mt-4 h-5 transition-opacity duration-500">
            {GENERATING_MESSAGES[msgIndex]}
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-amber-500/30 animate-pulse"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </div>

        <p className="text-gray-600 text-xs">Usually takes 5-10 seconds</p>
      </div>
    </Card>
  );
}

// ─── Main Component ───
export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('gallery');
  const [selectedCategory, setSelectedCategory] = useState<CrimeCategory | 'all'>('all');
  const [generatedCase, setGeneratedCase] = useState<CaseData | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<CaseTemplate | null>(null);
  const [customTheme, setCustomTheme] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'all') return caseTemplates;
    return caseTemplates.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  // ─── Actions ───
  const startClassicCase = () => {
    sessionStorage.setItem('ir-case-data', JSON.stringify(ashcroftGalleryCase));
    router.push('/game');
  };

  const generateFromTemplate = async (template: CaseTemplate) => {
    setActiveTemplate(template);
    setMode('generating');
    setErrorMsg('');
    await doGenerate(template.themePrompt, template.difficulty);
  };

  const generateCustomCase = async () => {
    setActiveTemplate(null);
    setMode('generating');
    setErrorMsg('');
    await doGenerate(customTheme.trim() || undefined, 'medium');
  };

  const generateSurpriseCase = async () => {
    const template = getRandomTemplate();
    await generateFromTemplate(template);
  };

  const doGenerate = async (theme?: string, difficulty?: string) => {
    try {
      const response = await fetch('/api/generate-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme, difficulty }),
      });
      const data = await response.json();
      if (data.success && data.caseData) {
        setGeneratedCase(data.caseData);
        setMode('preview');
      } else {
        setErrorMsg(data.error || 'Failed to generate case.');
        setMode('error');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
      setMode('error');
    }
  };

  const startGeneratedCase = () => {
    if (!generatedCase) return;
    sessionStorage.setItem('ir-case-data', JSON.stringify(generatedCase));
    router.push('/game');
  };

  const backToGallery = () => {
    setMode('gallery');
    setGeneratedCase(null);
    setActiveTemplate(null);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen relative overflow-auto">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-900/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-blue-900/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-purple-900/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 sm:py-12">
        {/* ─── Header ─── */}
        <div className="text-center mb-10">
          <div className="inline-block mb-4">
            <div className="w-20 h-20 mx-auto bg-amber-900/20 rounded-full flex items-center justify-center border-2 border-amber-700/30 shadow-xl shadow-amber-900/20">
              <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 via-amber-100 to-gray-100 mb-3">
            INTERROGATION ROOM
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light">
            Choose a case. Interrogate suspects. Crack the mystery.
          </p>
        </div>

        {/* ─── Gallery Mode ─── */}
        {mode === 'gallery' && (
          <>
            {/* Quick Actions Row */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              {/* Surprise Me */}
              <button
                onClick={generateSurpriseCase}
                className="group flex-1 flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-amber-950/50 to-orange-950/30 border border-amber-800/30 hover:border-amber-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-900/20"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-white font-semibold">Surprise Me</p>
                  <p className="text-amber-400/60 text-xs">Random case, instant action</p>
                </div>
              </button>

              {/* Custom Theme */}
              <button
                onClick={() => setMode('custom')}
                className="group flex-1 flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-950/50 to-indigo-950/30 border border-purple-800/30 hover:border-purple-600/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-900/20"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-white font-semibold">Custom Theme</p>
                  <p className="text-purple-400/60 text-xs">Describe your own mystery</p>
                </div>
              </button>

              {/* Classic Case */}
              <button
                onClick={startClassicCase}
                className="group flex-1 flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-gray-800/50 to-gray-900/30 border border-gray-700/30 hover:border-gray-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-gray-900/20"
              >
                <div className="w-12 h-12 rounded-xl bg-gray-800/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-white font-semibold">Classic Case</p>
                  <p className="text-gray-500 text-xs">The Ashcroft Gallery Theft</p>
                </div>
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  selectedCategory === 'all'
                    ? 'bg-amber-700/30 text-amber-300 border border-amber-600/40'
                    : 'bg-gray-800/50 text-gray-400 border border-gray-700/50 hover:border-gray-600 hover:text-gray-300'
                }`}
              >
                All Cases
              </button>
              {(Object.entries(CRIME_CATEGORIES) as [CrimeCategory, { label: string; color: string }][]).map(
                ([key, { label, color }]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedCategory(key)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                      selectedCategory === key
                        ? `bg-gray-800 ${color} border border-gray-600`
                        : 'bg-gray-800/50 text-gray-400 border border-gray-700/50 hover:border-gray-600 hover:text-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>

            {/* Section title */}
            <div className="flex items-center gap-3 mb-5">
              <h2 className="text-lg font-semibold text-gray-300">Case Files</h2>
              <div className="flex-1 h-px bg-gray-800" />
              <span className="text-xs text-gray-600">{filteredTemplates.length} cases</span>
            </div>

            {/* Case Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => generateFromTemplate(template)}
                  className={`group text-left p-5 rounded-xl bg-gradient-to-br ${template.gradient} border border-gray-800/60 hover:border-gray-600/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5`}
                >
                  {/* Top row: icon + category + difficulty */}
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-lg bg-gray-900/60 flex items-center justify-center ${template.accentColor} group-hover:scale-110 transition-transform`}>
                      <CaseIcon icon={template.icon} />
                    </div>
                    <DifficultyStars difficulty={template.difficulty} />
                  </div>

                  {/* Title + tagline */}
                  <h3 className="text-white font-bold text-base mb-1 group-hover:text-amber-200 transition-colors">
                    {template.title}
                  </h3>
                  <p className={`text-xs mb-3 italic ${template.accentColor} opacity-70`}>
                    {template.tagline}
                  </p>

                  {/* Description */}
                  <p className="text-gray-400 text-xs leading-relaxed mb-4 line-clamp-3">
                    {template.description}
                  </p>

                  {/* Footer tags */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider ${CRIME_CATEGORIES[template.category].color} bg-gray-900/60`}>
                      {template.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] text-gray-500 bg-gray-900/40">
                      {template.setting}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-12 text-center">
              <p className="text-xs text-gray-600">
                Each case is uniquely generated by AI — no two playthroughs are the same
              </p>
              <p className="text-xs text-gray-700 mt-1">
                Built with Next.js, TypeScript & Groq AI
              </p>
            </div>
          </>
        )}

        {/* ─── Custom Theme Mode ─── */}
        {mode === 'custom' && (
          <Card className="p-8 bg-gray-900/60 border-gray-800 rounded-xl max-w-2xl mx-auto">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button onClick={backToGallery} className="text-gray-500 hover:text-gray-300 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div className="w-10 h-10 rounded-lg bg-purple-900/30 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white">Create Your Mystery</h2>
              </div>

              <p className="text-gray-400 text-sm">
                Describe the setting, crime type, or vibe you want. The AI will build a complete mystery around your idea.
              </p>

              {/* Inspiration chips */}
              <div>
                <p className="text-xs text-gray-600 mb-2">Need inspiration?</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Murder at a ski lodge',
                    'Cybercrime in Tokyo',
                    'Poisoning at a wine tasting',
                    'Kidnapping in Paris',
                    'Arson at a museum',
                    'Jewel theft on a yacht',
                  ].map((idea) => (
                    <button
                      key={idea}
                      onClick={() => setCustomTheme(idea)}
                      className="px-3 py-1 rounded-full text-xs bg-gray-800/60 text-gray-400 border border-gray-700/50 hover:border-purple-600/50 hover:text-purple-300 transition-all"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <textarea
                  value={customTheme}
                  onChange={(e) => setCustomTheme(e.target.value)}
                  placeholder="e.g., A serial poisoning at an exclusive wine estate in Napa Valley during harvest season..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-none"
                  maxLength={300}
                />
                <p className="text-right text-xs text-gray-600 mt-1">{customTheme.length}/300</p>
              </div>

              <div className="flex gap-3">
                <Button onClick={backToGallery} variant="secondary" size="lg">
                  Back
                </Button>
                <Button
                  onClick={generateCustomCase}
                  variant="primary"
                  size="lg"
                  className="flex-1 bg-purple-700 hover:bg-purple-600 border-purple-600 shadow-lg shadow-purple-900/30"
                >
                  Generate Mystery
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* ─── Generating Mode ─── */}
        {mode === 'generating' && (
          <div className="max-w-2xl mx-auto">
            <GeneratingAnimation template={activeTemplate} customTheme={customTheme} />
          </div>
        )}

        {/* ─── Preview Mode ─── */}
        {mode === 'preview' && generatedCase && (
          <Card className="p-8 bg-gray-900/60 border-gray-800 rounded-xl max-w-3xl mx-auto">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-900/30 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Case Ready</h2>
                  {activeTemplate && (
                    <p className="text-xs text-gray-500">Generated from: {activeTemplate.title}</p>
                  )}
                </div>
              </div>

              {/* Case info */}
              <div>
                <h3 className="text-xl font-bold text-amber-300 mb-2">{generatedCase.title}</h3>
                <p className="text-gray-400 leading-relaxed text-sm">{generatedCase.summary}</p>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Crime', value: generatedCase.crime },
                  { label: 'Location', value: generatedCase.location },
                  { label: 'Victim', value: generatedCase.victim },
                  { label: 'Date', value: generatedCase.date },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">{label}</p>
                    <p className="text-xs text-gray-200 line-clamp-2">{value}</p>
                  </div>
                ))}
              </div>

              {/* Suspects */}
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Suspects</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {generatedCase.suspects.map((s) => (
                    <div key={s.id} className="bg-gray-800/40 rounded-lg p-4 border border-gray-700/50">
                      <div className="w-8 h-8 rounded-full bg-gray-700/50 flex items-center justify-center mb-2">
                        <span className="text-sm font-bold text-gray-300">{s.name[0]}</span>
                      </div>
                      <p className="font-medium text-sm text-gray-200">{s.name}</p>
                      <p className="text-xs text-gray-500">{s.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {[
                  `${generatedCase.suspects.length} Suspects`,
                  `${generatedCase.evidence.length} Evidence Items`,
                  `${generatedCase.contradictions.length} Contradictions`,
                ].map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-gray-800 border border-gray-700 rounded-full text-xs text-gray-300">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button onClick={backToGallery} variant="secondary" size="lg">
                  Back
                </Button>
                <Button
                  onClick={() => {
                    setGeneratedCase(null);
                    if (activeTemplate) {
                      generateFromTemplate(activeTemplate);
                    } else {
                      generateCustomCase();
                    }
                  }}
                  variant="secondary"
                  size="lg"
                  className="border-purple-700 text-purple-300 hover:bg-purple-900/20"
                >
                  Regenerate
                </Button>
                <Button
                  onClick={startGeneratedCase}
                  variant="primary"
                  size="lg"
                  className="flex-1 shadow-lg shadow-amber-900/30"
                >
                  Start Investigation
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* ─── Error Mode ─── */}
        {mode === 'error' && (
          <Card className="p-8 bg-gray-900/60 border-gray-800 rounded-xl max-w-2xl mx-auto">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-red-900/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white">Generation Failed</h2>
              <p className="text-gray-400 text-sm">{errorMsg}</p>
              <div className="flex gap-3 justify-center pt-2">
                <Button onClick={backToGallery} variant="secondary" size="lg">
                  Back to Cases
                </Button>
                <Button
                  onClick={() => {
                    if (activeTemplate) {
                      generateFromTemplate(activeTemplate);
                    } else {
                      generateCustomCase();
                    }
                  }}
                  variant="primary"
                  size="lg"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
