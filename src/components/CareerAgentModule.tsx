import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Send, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type {
  AgentMessage,
  ApplicationStatus,
  CareerRecommendation,
  ProjectRecommendation,
  SkillGapAnalysis,
  StudentProfile,
} from '../types/career';
import { MarkdownText } from './MarkdownText';

interface CareerAgentModuleProps {
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  skillGap: SkillGapAnalysis | null;
  acquiredSkillIds: string[];
  completedDayNumbers: number[];
  projects: ProjectRecommendation[];
  completedMilestoneIds: string[];
  opportunityStatuses: Record<string, ApplicationStatus>;
  completedInterviewCount: number;
  chatHistory: AgentMessage[];
  pendingDraftPrompt: string | null;
  isSending: boolean;
  error: string | null;
  onClearPendingDraft: () => void;
  onSendMessage: (message: string) => Promise<void>;
  onClearChat: () => void;
  onProceedToProgress: () => void;
}

const STARTER_PROMPTS = [
  'What is my highest-leverage next action today?',
  'Explain my critical skill gaps and how to close them fastest.',
  'How should I position my projects for applications?',
  'Adapt my study strategy for this week based on my hours.',
];

export const CareerAgentModule: React.FC<CareerAgentModuleProps> = ({
  profile,
  selectedCareer,
  skillGap,
  acquiredSkillIds,
  completedDayNumbers,
  projects,
  completedMilestoneIds,
  opportunityStatuses,
  completedInterviewCount,
  chatHistory,
  pendingDraftPrompt,
  isSending,
  error,
  onClearPendingDraft,
  onSendMessage,
  onClearChat,
  onProceedToProgress,
}) => {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (pendingDraftPrompt) {
      setInput(pendingDraftPrompt);
      onClearPendingDraft();
    }
  }, [pendingDraftPrompt, onClearPendingDraft]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bottomRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [chatHistory, isSending]);

  const totalMilestones = projects.reduce((sum, p) => sum + p.milestones.length, 0);
  const remainingGapCount = skillGap
    ? skillGap.missingSkills.filter((m) => !acquiredSkillIds.includes(m.id)).length
    : 0;
  const trackedAppsCount = Object.values(opportunityStatuses).filter((s) => s !== 'None').length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-9.5rem)] min-h-[540px]">
      {/* Header + Live Context Strip */}
      <div className="glass-surface rounded-2xl p-5 space-y-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-cyan-300">Module 08 · AI Career Agent</p>
            <h1 className="font-display text-2xl font-bold text-white">
              Personal Career Strategist
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {chatHistory.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Thread
              </button>
            )}
            <button
              type="button"
              onClick={onProceedToProgress}
              className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Progress Intelligence
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Context Awareness Summary */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-200">
          <span>
            Student: <strong className="text-white">{profile?.name ?? 'Not onboarded'}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span>
            Target:{' '}
            <strong className="text-cyan-300">
              {selectedCareer?.title ?? 'No career selected'}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="font-mono tabular-nums">
            Roadmap: {completedDayNumbers.length}/30 days
          </span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="font-mono tabular-nums">
            Open Gaps: {skillGap ? remainingGapCount : '—'}
          </span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="font-mono tabular-nums">
            Milestones: {completedMilestoneIds.length}/{totalMilestones}
          </span>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <span className="font-mono tabular-nums">Applications: {trackedAppsCount}</span>
          {completedInterviewCount > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="font-mono tabular-nums">
                Interviews: {completedInterviewCount} practiced
              </span>
            </>
          )}
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="flex-1 glass-surface rounded-2xl p-5 flex flex-col min-h-0">
        <div
          role="log"
          aria-label="Conversation with AI Career Agent"
          aria-live="polite"
          className="flex-1 overflow-y-auto pr-2 space-y-5"
        >
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-8 space-y-5">
              <Sparkles className="w-8 h-8 text-cyan-400" aria-hidden="true" />
              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-white">
                  Ask Anything About Your Career Plan
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  I already know your Student DNA, target career, skill gaps, roadmap days,
                  tracked opportunities, mock interviews, and project progress. Pick a starting
                  question or type your own below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isSending}
                    onClick={() => void onSendMessage(prompt)}
                    className="card-interactive p-3.5 min-h-[44px] rounded-xl border border-slate-800 bg-slate-900/70 text-xs text-slate-200 hover:text-white text-left cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl rounded-2xl px-4 py-3.5 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-md shadow-violet-950/30'
                      : 'bg-slate-900/80 border border-slate-800 text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1.5 text-[11px] text-slate-200/90">
                    <span className="font-medium">
                      {msg.role === 'user' ? profile?.name ?? 'You' : 'CareerX Agent'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {msg.role === 'user' ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <MarkdownText content={msg.content} />
                  )}
                </div>
              </motion.div>
            ))
          )}

          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 bg-slate-900/80 border border-slate-800 text-xs text-cyan-300 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400"
                />
                <span>Analysing your career context...</span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-100"
            >
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="pt-4 mt-4 border-t border-slate-800/80 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skill gaps, next roadmap task, project architecture, or applications..."
            aria-label="Message AI Career Agent"
            className="flex-1 rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-3 min-h-[44px] text-sm text-white placeholder:text-slate-400 focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="btn-primary-gradient inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
