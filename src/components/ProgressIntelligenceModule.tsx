import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookmarkCheck,
  CalendarCheck,
  Code2,
  Layers,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type {
  AdaptiveInsight,
  ApplicationStatus,
  CareerRecommendation,
  CareerRoadmap,
  ModuleId,
  ProjectRecommendation,
  SkillGapAnalysis,
  StudentProfile,
} from '../types/career';

interface ProgressIntelligenceModuleProps {
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  skillGap: SkillGapAnalysis | null;
  acquiredSkillIds: string[];
  roadmap: CareerRoadmap | null;
  completedDayNumbers: number[];
  projects: ProjectRecommendation[];
  completedMilestoneIds: string[];
  opportunityStatuses: Record<string, ApplicationStatus>;
  adaptiveInsight: AdaptiveInsight | null;
  isLoadingInsight: boolean;
  insightError: string | null;
  onRefreshInsight: () => Promise<void>;
  onNavigateModule: (module: ModuleId) => void;
}

export const ProgressIntelligenceModule: React.FC<ProgressIntelligenceModuleProps> = ({
  profile,
  selectedCareer,
  skillGap,
  acquiredSkillIds,
  roadmap,
  completedDayNumbers,
  projects,
  completedMilestoneIds,
  opportunityStatuses,
  adaptiveInsight,
  isLoadingInsight,
  insightError,
  onRefreshInsight,
  onNavigateModule,
}) => {
  const metrics = useMemo(() => {
    const totalDays = roadmap?.days.length ?? 30;
    const roadmapCompleted = completedDayNumbers.length;
    const roadmapPct = totalDays > 0 ? Math.round((roadmapCompleted / totalDays) * 100) : 0;

    const totalSkills = skillGap
      ? skillGap.existingSkills.length + skillGap.missingSkills.length
      : 0;
    const acquiredCount = skillGap
      ? skillGap.missingSkills.filter((m) => acquiredSkillIds.includes(m.id)).length
      : 0;
    const skillCoveragePct =
      totalSkills > 0 && skillGap
        ? Math.round(((skillGap.existingSkills.length + acquiredCount) / totalSkills) * 100)
        : 0;

    const totalMilestones = projects.reduce((sum, p) => sum + p.milestones.length, 0);
    const projectCompleted = projects.reduce(
      (sum, p) =>
        sum + p.milestones.filter((m) => completedMilestoneIds.includes(m.id)).length,
      0
    );
    const projectPct =
      totalMilestones > 0 ? Math.round((projectCompleted / totalMilestones) * 100) : 0;

    const statusValues = Object.values(opportunityStatuses);
    const savedCount = statusValues.filter((s) => s === 'Saved').length;
    const appliedCount = statusValues.filter((s) => s === 'Applied').length;
    const interviewingCount = statusValues.filter((s) => s === 'Interviewing').length;

    // Transparent weighted Career Readiness Index:
    // 40% Skill Coverage + 35% Roadmap Execution + 25% Project Execution
    const readinessIndex = selectedCareer
      ? Math.round(skillCoveragePct * 0.4 + roadmapPct * 0.35 + projectPct * 0.25)
      : 0;

    const weeklyBreakdown = [1, 2, 3, 4].map((wk) => {
      const wkDays = roadmap?.days.filter((d) => d.week === wk) ?? [];
      const done = wkDays.filter((d) => completedDayNumbers.includes(d.day)).length;
      const total = wkDays.length || (wk === 4 ? 9 : 7);
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return { week: wk, done, total, pct };
    });

    const nextPendingDay =
      roadmap?.days.find((d) => !completedDayNumbers.includes(d.day)) ?? null;

    return {
      totalDays,
      roadmapCompleted,
      roadmapPct,
      skillCoveragePct,
      acquiredCount,
      totalMilestones,
      projectCompleted,
      projectPct,
      savedCount,
      appliedCount,
      interviewingCount,
      readinessIndex,
      weeklyBreakdown,
      nextPendingDay,
    };
  }, [
    roadmap,
    completedDayNumbers,
    skillGap,
    acquiredSkillIds,
    projects,
    completedMilestoneIds,
    opportunityStatuses,
    selectedCareer,
  ]);

  if (!profile) {
    return (
      <div className="glass-surface rounded-2xl p-8 text-center space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Student DNA Required
        </h2>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          Complete your Student DNA onboarding to initialize progress tracking and career
          readiness analytics.
        </p>
        <button
          type="button"
          onClick={() => onNavigateModule('dna')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white cursor-pointer"
        >
          Go to Student DNA
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-cyan-300">Module 09 · Progress Intelligence</p>
          <h1 className="font-display text-2xl font-bold text-white">
            Career Readiness & Execution Telemetry
          </h1>
          <p className="text-sm text-slate-300">
            Live metrics computed from {profile.name}'s completed tasks, acquired skills, project
            milestones, and opportunity pipeline
          </p>
        </div>

        <button
          type="button"
          disabled={isLoadingInsight || !selectedCareer}
          onClick={onRefreshInsight}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-xs font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingInsight ? 'animate-spin' : ''}`} />
          Adapt Next-Best Action
        </button>
      </div>

      {/* Key Readiness Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Readiness Index</span>
            <Award className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.readinessIndex}%
          </p>
          <p className="text-xs text-slate-400">40% Skill · 35% Plan · 25% Build</p>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>30-Day Roadmap</span>
            <CalendarCheck className="w-4 h-4 text-violet-400" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.roadmapCompleted}/{metrics.totalDays}
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {metrics.roadmapPct}% daily tasks done
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Skill Coverage</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.skillCoveragePct}%
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {metrics.acquiredCount} new skills learned
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Project Builds</span>
            <Code2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.projectCompleted}/{metrics.totalMilestones}
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {metrics.projectPct}% milestones complete
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Applications</span>
            <BookmarkCheck className="w-4 h-4 text-amber-300" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {metrics.appliedCount + metrics.interviewingCount}
          </p>
          <p className="text-xs text-slate-400 tabular-nums">
            {metrics.savedCount} saved · {metrics.interviewingCount} interviewing
          </p>
        </div>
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
              <p className="text-xs text-slate-400">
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
                  <span className="font-mono text-slate-400 tabular-nums">
                    {wk.done}/{wk.total} days ({wk.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 transition-all duration-300"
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
                className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Resume Day {metrics.nextPendingDay.day}
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-400">
                Practice mock interviews or track opportunities to raise readiness.
              </p>
              <button
                type="button"
                onClick={() => onNavigateModule('identity')}
                className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Identity & Prep
              </button>
            </div>
          )}
        </section>

        {/* Adaptive Recommendation Engine */}
        <section className="lg:col-span-6 glass-surface-elevated rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Adaptive Career Guidance
              </h2>
            </div>
            {adaptiveInsight && (
              <span className="text-xs font-mono text-slate-400">
                {adaptiveInsight.focusArea}
              </span>
            )}
          </div>

          {insightError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs text-rose-200">
              {insightError}
            </div>
          )}

          {isLoadingInsight ? (
            <div className="space-y-3 animate-pulse py-4">
              <div className="h-5 w-2/3 rounded bg-slate-800" />
              <div className="h-16 w-full rounded bg-slate-800/80" />
              <div className="h-12 w-full rounded bg-slate-800/60" />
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
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-xs font-semibold text-white cursor-pointer"
              >
                Choose Career Path
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : adaptiveInsight ? (
            <div className="space-y-4">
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
                <p className="text-xs font-medium text-slate-400">Why This Matters Now</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {adaptiveInsight.rationale}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-6 space-y-3">
              <p className="text-sm text-slate-300 leading-relaxed">
                Click "Adapt Next-Best Action" to have Gemini evaluate your completed roadmap tasks,
                acquired skills, project milestones, and tracked applications for{' '}
                {selectedCareer.title}.
              </p>
              <button
                type="button"
                onClick={onRefreshInsight}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-xs font-semibold text-white cursor-pointer"
              >
                Generate Adaptive Insight
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-400">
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
