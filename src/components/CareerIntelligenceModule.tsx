import React from 'react';
import { ArrowRight, Check, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import type { CareerRecommendation, StudentProfile } from '../types/career';
import { EmptyPrerequisiteCard, ErrorAlert } from './ui/ModuleFeedback';

interface CareerIntelligenceModuleProps {
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  selectedCareerId: string | null;
  isLoading: boolean;
  error: string | null;
  onGenerateRecommendations: () => Promise<void>;
  onSelectCareer: (career: CareerRecommendation) => void;
  onProceedToSkillGap: () => void;
  onGoToDna: () => void;
}

export const CareerIntelligenceModule: React.FC<CareerIntelligenceModuleProps> = ({
  profile,
  recommendations,
  selectedCareerId,
  isLoading,
  error,
  onGenerateRecommendations,
  onSelectCareer,
  onProceedToSkillGap,
  onGoToDna,
}) => {
  if (!profile) {
    return (
      <EmptyPrerequisiteCard
        title="Complete Student DNA First"
        description="CareerX needs your academic background, skills, and career goals before computing your three tailored career paths."
        ctaLabel="Go to Student DNA"
        onAction={onGoToDna}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-cyan-300">Module 02 · AI Career Intelligence</p>
          <h1 className="font-display text-2xl font-bold text-white">
            Recommended Career Trajectories for {profile.name}
          </h1>
          <p className="text-sm text-slate-300">
            {profile.educationLevel} · {profile.currentYear} · {profile.dailyHours} hrs/day budget
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={onGenerateRecommendations}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {recommendations.length > 0 ? 'Re-run AI Analysis' : 'Generate Recommendations'}
          </button>

          {selectedCareerId && (
            <button
              type="button"
              onClick={onProceedToSkillGap}
              className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Analyse Skill Gaps
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={onGenerateRecommendations} />}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Generating career recommendations"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="glass-surface skeleton-shimmer rounded-2xl p-6 space-y-4">
              <div className="h-4 w-28 rounded bg-slate-800/80" />
              <div className="h-7 w-3/4 rounded bg-slate-800/80" />
              <div className="h-16 w-full rounded bg-slate-800/70" />
              <div className="h-24 w-full rounded bg-slate-800/50" />
              <div className="h-10 w-full rounded-xl bg-slate-800/80" />
            </div>
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="glass-surface-elevated rounded-2xl p-10 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Ready to Synthesise Your Career Options
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Click below to run Gemini AI against your Student DNA and discover three personalized
            career paths.
          </p>
          <button
            type="button"
            onClick={onGenerateRecommendations}
            className="group btn-primary-gradient inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            Generate 3 Career Paths
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {recommendations.map((career, index) => {
            const isSelected = career.id === selectedCareerId;
            const fitPct = Math.min(100, Math.max(0, career.fitAlignment));
            return (
              <motion.article
                key={career.id}
                aria-current={isSelected ? 'true' : undefined}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.24,
                  delay: index * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`card-interactive rounded-2xl p-6 flex flex-col justify-between ${
                  isSelected
                    ? 'glass-surface-elevated ring-1 ring-cyan-400/75 shadow-xl shadow-cyan-950/35'
                    : 'glass-surface'
                }`}
              >
                <div className="space-y-4">
                  {/* Unboxed metadata header row */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300 font-medium">
                      0{index + 1} · {career.domain}
                    </span>
                    <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                      {fitPct}% Match
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-bold text-white leading-snug">
                      {career.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">{career.summary}</p>
                  </div>

                  {/* Alignment progress bar */}
                  <div
                    role="progressbar"
                    aria-label={`${career.title} DNA alignment`}
                    aria-valuenow={fitPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden"
                  >
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.55, delay: 0.1 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 origin-left"
                      style={{ width: `${fitPct}%` }}
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-2">
                    <h3 className="text-xs font-semibold text-cyan-300">
                      Why This Matches Your DNA
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{career.whyItMatches}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-2">
                    <h3 className="text-xs font-semibold text-slate-200">Target Roles</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {career.keyRoles.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                      <TrendingUp className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
                      <span>Growth Outlook</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{career.growthOutlook}</p>
                  </div>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-800/80 space-y-2.5">
                  <p className="text-xs text-slate-300 truncate">
                    Focus: {career.coreFocusAreas.join(' · ')}
                  </p>

                  <div className="space-y-2">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelectCareer(career)}
                      className={`group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/20 border border-cyan-400/60 text-cyan-200 transition-colors'
                          : 'btn-primary-gradient text-white'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          Selected Career Path
                        </>
                      ) : (
                        <>
                          Select This Career
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>

                    {isSelected && (
                      <button
                        type="button"
                        onClick={onProceedToSkillGap}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors cursor-pointer"
                      >
                        Audit Skill Gaps for This Path
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
