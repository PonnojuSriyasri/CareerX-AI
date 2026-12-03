import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Layers, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import type { CareerRecommendation, SkillGapAnalysis, StudentProfile } from '../types/career';
import { EmptyPrerequisiteCard, ErrorAlert } from './ui/ModuleFeedback';

interface SkillGapModuleProps {
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  skillGap: SkillGapAnalysis | null;
  acquiredSkillIds: string[];
  isLoading: boolean;
  error: string | null;
  onRunSkillGap: () => Promise<void>;
  onToggleAcquiredSkill: (skillId: string) => void;
  onProceedToRoadmap: () => void;
  onGoToCareers: () => void;
}

type PriorityFilter = 'All' | 'Critical' | 'High' | 'Moderate' | 'Acquired';

export const SkillGapModule: React.FC<SkillGapModuleProps> = ({
  profile,
  selectedCareer,
  skillGap,
  acquiredSkillIds,
  isLoading,
  error,
  onRunSkillGap,
  onToggleAcquiredSkill,
  onProceedToRoadmap,
  onGoToCareers,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');

  const computedStats = useMemo(() => {
    const monthlyBudgetHours = Math.round((profile?.dailyHours ?? 2) * 30 * 10) / 10;
    if (!skillGap) {
      return {
        liveCoverage: 0,
        criticalRemaining: 0,
        highRemaining: 0,
        moderateRemaining: 0,
        totalHoursRemaining: 0,
        acquiredCount: 0,
        monthlyBudgetHours,
      };
    }

    const totalSkills = skillGap.existingSkills.length + skillGap.missingSkills.length;
    const acquiredCount = skillGap.missingSkills.filter((m) =>
      acquiredSkillIds.includes(m.id)
    ).length;
    const liveCoverage =
      totalSkills > 0
        ? Math.min(
            100,
            Math.round(((skillGap.existingSkills.length + acquiredCount) / totalSkills) * 100)
          )
        : skillGap.overallCoveragePercent;

    const remaining = skillGap.missingSkills.filter((m) => !acquiredSkillIds.includes(m.id));
    return {
      liveCoverage,
      criticalRemaining: remaining.filter((m) => m.priority === 'Critical').length,
      highRemaining: remaining.filter((m) => m.priority === 'High').length,
      moderateRemaining: remaining.filter((m) => m.priority === 'Moderate').length,
      totalHoursRemaining: remaining.reduce((sum, m) => sum + Math.max(0, m.estimatedHours), 0),
      acquiredCount,
      monthlyBudgetHours,
    };
  }, [skillGap, acquiredSkillIds, profile]);

  const filteredMissing = useMemo(() => {
    if (!skillGap) return [];
    return skillGap.missingSkills.filter((item) => {
      const isAcquired = acquiredSkillIds.includes(item.id);
      if (priorityFilter === 'All') return true;
      if (priorityFilter === 'Acquired') return isAcquired;
      return item.priority === priorityFilter && !isAcquired;
    });
  }, [skillGap, priorityFilter, acquiredSkillIds]);

  if (!profile || !selectedCareer) {
    return (
      <EmptyPrerequisiteCard
        title="Select a Career Path First"
        description="Choose one of your AI-recommended career trajectories to benchmark your existing skills against role requirements."
        ctaLabel="Go to Career Intelligence"
        onAction={onGoToCareers}
      />
    );
  }

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (computedStats.liveCoverage / 100) * circumference;

  const pacingSummary =
    computedStats.totalHoursRemaining > computedStats.monthlyBudgetHours * 1.25
      ? `Total gap effort (${computedStats.totalHoursRemaining}h) exceeds your 30-day budget (${computedStats.monthlyBudgetHours}h at ${profile.dailyHours} hrs/day) — prioritize Critical items first.`
      : `Fits comfortably within your 30-day study budget (${computedStats.monthlyBudgetHours}h available at ${profile.dailyHours} hrs/day).`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-cyan-300">Module 03 · Skill Gap Analyser</p>
          <h1 className="font-display text-2xl font-bold text-white">
            Skill Audit: {selectedCareer.title}
          </h1>
          <p className="text-sm text-slate-300">
            Comparing {profile.technicalSkills.length} current skills against target role
            expectations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={onRunSkillGap}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {skillGap ? 'Re-analyse Gaps' : 'Run Skill Audit'}
          </button>

          {skillGap && (
            <button
              type="button"
              onClick={onProceedToRoadmap}
              className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Build 30-Day Roadmap
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={onRunSkillGap} />}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Analysing skill gaps"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-4 glass-surface skeleton-shimmer rounded-2xl p-6 h-56" />
          <div className="lg:col-span-8 glass-surface skeleton-shimmer rounded-2xl p-6 h-56" />
        </div>
      ) : !skillGap ? (
        <div className="glass-surface-elevated rounded-2xl p-10 text-center space-y-4">
          <Layers className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Run Your Skill Gap Audit
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Let Gemini AI benchmark your current stack against {selectedCareer.title} and identify
            high-leverage learning priorities.
          </p>
          <button
            type="button"
            onClick={onRunSkillGap}
            className="group btn-primary-gradient inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            Analyse Skill Gaps
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      ) : (
        <>
          {/* Visual Progress Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-4 glass-surface rounded-2xl p-6 flex items-center gap-6">
              <div
                role="progressbar"
                aria-label="Role readiness skill coverage"
                aria-valuenow={computedStats.liveCoverage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative w-28 h-28 shrink-0 flex items-center justify-center"
              >
                <svg aria-hidden="true" className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="rgba(148,163,184,0.16)"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="url(#skillGapGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    fill="none"
                    style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                  <defs>
                    <linearGradient id="skillGapGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-bold text-white tabular-nums">
                    {computedStats.liveCoverage}%
                  </span>
                  <span className="text-[11px] text-slate-300">Coverage</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-cyan-300">Role Readiness Coverage</p>
                <p className="text-sm text-slate-300 leading-relaxed">{skillGap.summary}</p>
              </div>
            </div>

            <div className="lg:col-span-8 glass-surface rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-slate-300">Existing Assets</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                    {skillGap.existingSkills.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-300">Critical Gaps</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-rose-400 tabular-nums">
                    {computedStats.criticalRemaining}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-300">High / Mod Gaps</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-amber-300 tabular-nums">
                    {computedStats.highRemaining + computedStats.moderateRemaining}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-300">Est. Study Remaining</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                    {computedStats.totalHoursRemaining}h
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 space-y-2">
                <p className="text-xs font-medium text-slate-200">
                  Recommended Learning Sequence &amp; Pacing
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {skillGap.priorityOrder.join('  →  ')}
                </p>
                <p className="text-xs text-cyan-300/90 leading-relaxed">{pacingSummary}</p>
              </div>
            </div>
          </div>

          {/* Detailed Two-Column Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Existing Transferable Skills */}
            <section className="lg:col-span-5 glass-surface rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-white">
                  Existing &amp; Transferable Skills
                </h2>
                <span className="font-mono text-xs text-emerald-400 tabular-nums">
                  {skillGap.existingSkills.length} matched
                </span>
              </div>

              <div className="divide-y divide-slate-800/80">
                {skillGap.existingSkills.map((skill) => (
                  <div key={skill.name} className="py-3.5 first:pt-1 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-sm text-white">{skill.name}</span>
                      <span className="text-xs font-mono text-emerald-400">
                        {skill.proficiencyEstimate}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{skill.relevance}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Missing Skills & Priorities */}
            <section className="lg:col-span-7 glass-surface rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Target Skill Gaps &amp; Priorities
                  </h2>
                  <p className="text-xs text-slate-300">
                    Mark skills acquired as you master them to update your readiness index
                  </p>
                </div>

                {/* Segmented Filter Control */}
                <div
                  role="tablist"
                  aria-label="Filter target skill gaps by priority"
                  className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B18] border border-slate-800"
                >
                  {(['All', 'Critical', 'High', 'Moderate', 'Acquired'] as PriorityFilter[]).map(
                    (tab) => {
                      const active = priorityFilter === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setPriorityFilter(tab)}
                          className={`relative px-3 py-1.5 min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? 'text-white' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="skill-priority-tab"
                              aria-hidden="true"
                              transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                              className="absolute inset-0 rounded-md bg-violet-600 shadow-sm"
                            />
                          )}
                          <span className="relative z-10">{tab}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="divide-y divide-slate-800/80">
                {filteredMissing.length === 0 ? (
                  <p className="py-6 text-sm text-slate-300 text-center">
                    No skills match the selected filter.
                  </p>
                ) : (
                  filteredMissing.map((item) => {
                    const isAcquired = acquiredSkillIds.includes(item.id);
                    const priorityTone = isAcquired
                      ? 'text-emerald-400'
                      : item.priority === 'Critical'
                        ? 'text-rose-400'
                        : item.priority === 'High'
                          ? 'text-amber-300'
                          : 'text-cyan-300';

                    return (
                      <div
                        key={item.id}
                        className="py-3.5 first:pt-1 last:pb-0 flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span
                              className={`font-medium text-sm ${
                                isAcquired ? 'line-through text-slate-400' : 'text-white'
                              }`}
                            >
                              {item.name}
                            </span>
                            <span aria-hidden="true" className="text-xs text-slate-400">
                              ·
                            </span>
                            <span className={`text-xs font-medium ${priorityTone}`}>
                              {isAcquired ? 'Acquired' : `${item.priority} Priority`}
                            </span>
                            <span aria-hidden="true" className="text-xs text-slate-400">
                              ·
                            </span>
                            <span className="text-xs text-slate-300">{item.category}</span>
                            <span aria-hidden="true" className="text-xs text-slate-400">
                              ·
                            </span>
                            <span className="text-xs font-mono text-slate-300 tabular-nums">
                              ~{item.estimatedHours}h
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{item.whyNeeded}</p>
                        </div>

                        <button
                          type="button"
                          aria-pressed={isAcquired}
                          aria-label={
                            isAcquired ? `Mark ${item.name} unlearned` : `Mark ${item.name} learned`
                          }
                          onClick={() => onToggleAcquiredSkill(item.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isAcquired
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50 hover:text-white'
                          }`}
                        >
                          {isAcquired ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Acquired
                            </>
                          ) : (
                            <>
                              <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                              Mark Learned
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
};
