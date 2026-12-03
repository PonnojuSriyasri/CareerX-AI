import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileBadge2,
  Mic,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  CareerRecommendation,
  IdentityKit,
  InterviewEvaluation,
  StudentProfile,
} from '../types/career';

interface IdentityStudioModuleProps {
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  identityKit: IdentityKit | null;
  isLoadingKit: boolean;
  kitError: string | null;
  onGenerateIdentityKit: () => Promise<void>;
  onEvaluateAnswer: (params: {
    questionId: string;
    question: string;
    answer: string;
  }) => Promise<InterviewEvaluation>;
  onProceedToAgent: () => void;
  onGoToCareers: () => void;
}

export const IdentityStudioModule: React.FC<IdentityStudioModuleProps> = ({
  profile,
  selectedCareer,
  identityKit,
  isLoadingKit,
  kitError,
  onGenerateIdentityKit,
  onEvaluateAnswer,
  onProceedToAgent,
  onGoToCareers,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [showApproachHint, setShowApproachHint] = useState(false);
  const [answerDraft, setAnswerDraft] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluations, setEvaluations] = useState<Record<string, InterviewEvaluation>>({});

  if (!profile || !selectedCareer) {
    return (
      <div className="glass-surface rounded-2xl p-8 text-center space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Select a Career Path First
        </h2>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          Choose your target career path so CareerX can craft your tailored LinkedIn headline,
          resume bullets, and mock interview practice.
        </p>
        <button
          type="button"
          onClick={onGoToCareers}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white cursor-pointer"
        >
          Go to Career Intelligence
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const activeQuestion =
    identityKit?.mockInterviewQuestions.find((q) => q.id === selectedQuestionId) ??
    identityKit?.mockInterviewQuestions[0] ??
    null;

  const activeEvaluation = activeQuestion ? evaluations[activeQuestion.id] ?? null : null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleEvaluateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !answerDraft.trim() || isEvaluating) return;
    setIsEvaluating(true);
    setEvalError(null);
    try {
      const result = await onEvaluateAnswer({
        questionId: activeQuestion.id,
        question: activeQuestion.question,
        answer: answerDraft,
      });
      setEvaluations((prev) => ({ ...prev, [activeQuestion.id]: result }));
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-cyan-300">
            Module 07 · Professional Identity & Mock Interview Studio
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            Identity Kit & Interview Prep: {selectedCareer.title}
          </h1>
          <p className="text-sm text-slate-300">
            Tailored LinkedIn headline, portfolio bullets, and interactive Gemini mock interview
            coaching
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isLoadingKit}
            onClick={onGenerateIdentityKit}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingKit ? 'animate-spin' : ''}`} />
            {identityKit ? 'Refresh Identity Kit' : 'Generate Identity Kit'}
          </button>

          {identityKit && (
            <button
              type="button"
              onClick={onProceedToAgent}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-xs font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI Career Agent
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {kitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 flex items-center justify-between gap-4 text-sm text-rose-200"
        >
          <span>{kitError}</span>
          <button
            type="button"
            onClick={onGenerateIdentityKit}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-medium text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {isLoadingKit ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-surface rounded-2xl p-6 h-72 animate-pulse" />
          <div className="lg:col-span-7 glass-surface rounded-2xl p-6 h-72 animate-pulse" />
        </div>
      ) : !identityKit ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-4">
          <FileBadge2 className="w-8 h-8 text-cyan-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-white">
            Build Your Professional Identity & Interview Pack
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Gemini AI will turn your Student DNA and project builds into a crisp headline, bio,
            resume bullets, and interactive mock interview questions.
          </p>
          <button
            type="button"
            onClick={onGenerateIdentityKit}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white cursor-pointer"
          >
            Generate Identity Kit
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Headline, Bio & Resume Bullets */}
          <section className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-cyan-300">
                  LinkedIn / Portfolio Headline
                </h2>
                <button
                  type="button"
                  onClick={() => copyText('headline', identityKit.headline)}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedField === 'headline' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm font-medium text-white leading-relaxed">
                {identityKit.headline}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-violet-300">
                  Profile Bio / About Statement
                </h2>
                <button
                  type="button"
                  onClick={() => copyText('bio', identityKit.linkedinSummary)}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedField === 'bio' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {identityKit.linkedinSummary}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-slate-200">
                  Resume & Portfolio Impact Bullets
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    copyText('bullets', identityKit.resumeBullets.map((b) => `• ${b}`).join('\n'))
                  }
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  {copiedField === 'bullets' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy All
                    </>
                  )}
                </button>
              </div>

              <ul className="space-y-2.5 text-sm text-slate-300">
                {identityKit.resumeBullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-cyan-400 mt-1 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right: Interactive Mock Interview Coach */}
          <section className="lg:col-span-7 glass-surface-elevated rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-cyan-400" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Interactive Mock Interview Practice
                </h2>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#070B18] border border-slate-800">
                {identityKit.mockInterviewQuestions.map((q, idx) => {
                  const isCurrent = activeQuestion?.id === q.id;
                  const isAnswered = Boolean(evaluations[q.id]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setSelectedQuestionId(q.id);
                        setShowApproachHint(false);
                        setEvalError(null);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrent
                          ? 'bg-violet-600 text-white'
                          : isAnswered
                            ? 'text-emerald-300 hover:text-white'
                            : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      Question {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeQuestion && (
              <div className="space-y-4">
                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-cyan-300 font-medium">
                      Focus: {activeQuestion.focusArea}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowApproachHint((prev) => !prev)}
                      className="text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
                    >
                      {showApproachHint ? 'Hide Strategy Hint' : 'Show Strategy Hint'}
                    </button>
                  </div>

                  <p className="font-display text-lg font-semibold text-white leading-snug">
                    {activeQuestion.question}
                  </p>

                  {showApproachHint && (
                    <p className="text-xs text-violet-200 bg-violet-950/30 border border-violet-500/30 rounded-xl p-3 leading-relaxed">
                      Recommended Approach: {activeQuestion.sampleApproach}
                    </p>
                  )}
                </div>

                <form onSubmit={handleEvaluateSubmit} className="space-y-3">
                  <label htmlFor="mock-answer" className="block text-xs font-medium text-slate-300">
                    Your Response
                  </label>
                  <textarea
                    id="mock-answer"
                    rows={4}
                    value={answerDraft}
                    onChange={(e) => setAnswerDraft(e.target.value)}
                    placeholder="Type how you would answer this question in an interview..."
                    className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none resize-y"
                  />

                  {evalError && <p className="text-xs text-rose-400">{evalError}</p>}

                  <div className="flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={isEvaluating || !answerDraft.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-xs font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {isEvaluating ? (
                        <>
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Evaluating Answer...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          Evaluate My Answer
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {activeEvaluation && (
                  <div className="pt-4 border-t border-slate-800/80 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Gemini Feedback</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-emerald-400">What Worked Well</p>
                        <ul className="space-y-1 text-slate-300">
                          {activeEvaluation.strengths.map((st, idx) => (
                            <li key={idx}>· {st}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-semibold text-amber-300">How to Strengthen</p>
                        <ul className="space-y-1 text-slate-300">
                          {activeEvaluation.improvements.map((imp, idx) => (
                            <li key={idx}>· {imp}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 space-y-1">
                      <p className="text-xs font-semibold text-violet-300">
                        Polished Sample Framing
                      </p>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {activeEvaluation.revisedSampleAnswer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
