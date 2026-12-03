import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookmarkCheck,
  CalendarCheck,
  Code2,
  Download,
  Layers,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { computeWorkspaceMetrics } from '../lib/careerAnalytics';
import type {
  AdaptiveInsight,
  ApplicationStatus,
  CareerRecommendation,
  CareerRoadmap,
  CareerWorkspaceState,
  InterviewEvaluation,
  ModuleId,
  ProjectRecommendation,
  SkillGapAnalysis,
  StudentProfile,
} from '../types/career';
import { EmptyPrerequisiteCard, ErrorAlert } from './ui/ModuleFeedback';

interface ProgressIntelligenceModuleProps {
  workspace?: CareerWorkspaceState;
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  skillGap: SkillGapAnalysis | null;
  acquiredSkillIds: string[];
  roadmap: CareerRoadmap | null;
  completedDayNumbers: number[];
  projects: ProjectRecommendation[];
  completedMilestoneIds: string[];
  interviewEvaluations?: Record<string, InterviewEvaluation>;
  opportunityStatuses: Record<string, ApplicationStatus>;
  adaptiveInsight: AdaptiveInsight | null;
  isLoadingInsight: boolean;
  insightError: string | null;
  onRefreshInsight: () => Promise<void>;
  onExportPlan?: () => void;
  onNavigateModule: (module: ModuleId) => void;
}

export const ProgressIntelligenceModule: React.FC<ProgressIntelligenceModuleProps> = ({
  workspace,
  profile,
  selectedCareer,
  skillGap,
  acquiredSkillIds,
  roadmap,
  completedDayNumbers,
  projects,
  completedMilestoneIds,
  interviewEvaluations = {},
  opportunityStatuses,
  adaptiveInsight,
  isLoadingInsight,
  insightError,
  onRefreshInsight,
  onExportPlan,
  onNavigateModule,
}) => {
  const metrics = useMemo(() => {
    const resolvedState: CareerWorkspaceState = workspace ?? {
      sessionId: 'preview',
      profile,
      recommendations: selectedCareer ? [selectedCareer] : [],
      selectedCareerId: selectedCareer?.id ?? null,
      skillGap,
      acquiredSkillIds,
      roadmap,
      completedDayNumbers,
      projects,
      activeProjectId: null,
      completedMilestoneIds,
      identityKit: null,
      interviewEvaluations,
      opportunityStatuses,
      chatHistory: [],
      adaptiveInsight,
    };
    return computeWorkspaceMetrics(resolvedState, selectedCareer);
  }, [
    workspace,
    profile,
    selectedCareer,
    skillGap,
    acquiredSkillIds,
    roadmap,
    completedDayNumbers,
    projects,
    completedMilestoneIds,
    interviewEvaluations,
    opportunityStatuses,
    adaptiveInsight,
  ]);

  if (!profile) {
    return (
      <EmptyPrerequisiteCard
        title="Student DNA Required"
        description="Complete your Student DNA onboarding to initialize progress tracking and career readiness analytics."
        ctaLabel="Go to Student DNA"
        onAction={() => onNavigateModule('dna')}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-cyan-300">Module 09 · Progress Intelligence</p>
          <h1 className="font-display text-2xl font-bold text-white">
            Career Readiness &amp; Execution Analytics
          </h1>
          <p className="text-sm text-slate-300">
            Live metrics computed from {profile.name}&apos;s completed tasks, acquired skills,
            project milestones, mock interviews, and opportunity pipeline
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onExportPlan && (
            <button
              type="button"
              onClick={onExportPlan}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
              Export Career Plan (.md)
            </button>
          )}

          <button
            type="button"
            disabled={isLoadingInsight || !selectedCareer}
            onClick={onRefreshInsight}
            className="btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoadingInsight ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Adapt Next-Best Action
          </button>
        </div>
      </div>

      {/* Key Readiness Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface card-interactive rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Readiness Index</span>
            <Award className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.readinessIndex}%
          </p>
          <p className="text-xs text-slate-300">40% Skill · 35% Plan · 25% Build</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface card-interactive rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>30-Day Roadmap</span>
            <CalendarCheck className="w-4 h-4 text-violet-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.roadmapCompleted}/{metrics.totalDays}
          </p>
          <p className="text-xs text-slate-300 tabular-nums">
            {metrics.roadmapPct}% daily tasks done
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface card-interactive rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Skill Coverage</span>
            <Layers className="w-4 h-4 text-blue-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.skillCoveragePct}%
          </p>
          <p className="text-xs text-slate-300 tabular-nums">
            {metrics.acquiredCount} new skills learned
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface card-interactive rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Project Builds</span>
            <Code2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.projectCompleted}/{metrics.totalMilestones}
          </p>
          <p className="text-xs text-slate-300 tabular-nums">
            {metrics.projectPct}% milestones complete
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface card-interactive rounded-2xl p-5 space-y-2"
        >
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Pipeline &amp; Prep</span>
            <BookmarkCheck className="w-4 h-4 text-amber-300" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.appliedCount + metrics.interviewingCount}
          </p>
          <p className="text-xs text-slate-300 tabular-nums">
            {metrics.savedCount} saved · {metrics.interviewPracticedCount} mock Qs
          </p>
        </motion.div>
      </div>

      {/* Weekly Momentum & Adaptive Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Weekly Roadmap Momentum */}
        <section className="lg:col-span-6 glass-surface rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Weekly Roadmap Velocity
              </h2>
              <p className="text-xs text-slate-300">
                Completion distribution across Weeks 1–4
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('roadmap')}
              className="text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              Open Roadmap →
            </button>
          </div>

          <div className="space-y-4">
            {metrics.weeklyBreakdown.map((wk) => (
              <div key={wk.week} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-medium">Week {wk.week}</span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {wk.done}/{wk.total} days ({wk.pct}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`Week ${wk.week} completion`}
                  aria-valuenow={wk.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2.5 w-full rounded-full bg-slate-800/90 overflow-hidden"
                >
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: 0.45,
                      delay: wk.week * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 origin-left"
                    style={{ width: `${wk.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {metrics.nextPendingDay ? (
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-cyan-300 font-medium">Up Next in Roadmap</p>
                <p className="text-sm font-medium text-white truncate">
                  Day {metrics.nextPendingDay.day}: {metrics.nextPendingDay.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateModule('roadmap')}
                className="px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Resume Day {metrics.nextPendingDay.day}
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-300">
                Practice mock interviews or track opportunities to raise readiness.
              </p>
              <button
                type="button"
                onClick={() => onNavigateModule('identity')}
                className="px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Identity &amp; Prep
              </button>
            </div>
          )}
        </section>

        {/* Adaptive Recommendation Engine */}
        <section className="lg:col-span-6 glass-surface-elevated rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-white">
                Adaptive Career Guidance
              </h2>
            </div>
            {adaptiveInsight && (
              <span className="text-xs font-mono text-slate-300">
                {adaptiveInsight.focusArea}
              </span>
            )}
          </div>

          {insightError && <ErrorAlert message={insightError} onRetry={onRefreshInsight} />}

          {isLoadingInsight ? (
            <div
              aria-busy="true"
              aria-label="Generating adaptive career guidance"
              className="space-y-3 py-4"
            >
              <div className="h-5 w-2/3 rounded skeleton-shimmer" />
              <div className="h-16 w-full rounded skeleton-shimmer" />
              <div className="h-12 w-full rounded skeleton-shimmer" />
            </div>
          ) : !selectedCareer ? (
            <div className="py-6 space-y-3">
              <p className="text-sm text-slate-300">
                Select a target career path in AI Career Intelligence to activate adaptive progress
                recommendations.
              </p>
              <button
                type="button"
                onClick={() => onNavigateModule('careers')}
                className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-white cursor-pointer"
              >
                Choose Career Path
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : adaptiveInsight ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <div>
                <p className="text-xs font-medium text-cyan-300">Adaptive Diagnosis</p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  {adaptiveInsight.headline}
                </h3>
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                <p className="text-xs font-medium text-violet-300">Recommended Next Action</p>
                <p className="text-sm text-white leading-relaxed">
                  {adaptiveInsight.nextBestAction}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                <p className="text-xs font-medium text-slate-300">Why This Matters Now</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {adaptiveInsight.rationale}
                </p>
              </div>
            </motion.div>
          ) : (
            <div className="py-6 space-y-3">
              <p className="text-sm text-slate-300 leading-relaxed">
                Click &quot;Adapt Next-Best Action&quot; to have Gemini evaluate your completed
                roadmap tasks, acquired skills, project milestones, mock interviews, and tracked
                applications for {selectedCareer.title}.
              </p>
              <button
                type="button"
                onClick={onRefreshInsight}
                className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold text-white cursor-pointer"
              >
                Generate Adaptive Insight
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-300">
              Need deeper strategic feedback or mock interview coaching?
            </span>
            <button
              type="button"
              onClick={() => onNavigateModule('agent')}
              className="font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              Ask AI Career Agent →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
