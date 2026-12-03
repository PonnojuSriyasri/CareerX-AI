import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  RefreshCw,
  Search,
} from 'lucide-react';
import { motion } from 'motion/react';
import { isSafeExternalUrl } from '../lib/careerAnalytics';
import type { CareerRecommendation, CareerRoadmap, StudentProfile } from '../types/career';
import { EmptyPrerequisiteCard, ErrorAlert } from './ui/ModuleFeedback';

interface RoadmapModuleProps {
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  roadmap: CareerRoadmap | null;
  completedDayNumbers: number[];
  isLoading: boolean;
  error: string | null;
  onGenerateRoadmap: () => Promise<void>;
  onToggleDayCompleted: (dayNumber: number) => void;
  onExportPlan?: () => void;
  onProceedToProjects: () => void;
  onGoToCareers: () => void;
}

export const RoadmapModule: React.FC<RoadmapModuleProps> = ({
  profile,
  selectedCareer,
  roadmap,
  completedDayNumbers,
  isLoading,
  error,
  onGenerateRoadmap,
  onToggleDayCompleted,
  onExportPlan,
  onProceedToProjects,
  onGoToCareers,
}) => {
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [showIncompleteOnly, setShowIncompleteOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const totalDays = roadmap?.days.length ?? 30;
  const completedCount = completedDayNumbers.length;
  const overallPercent =
    totalDays > 0 ? Math.min(100, Math.round((completedCount / totalDays) * 100)) : 0;

  const activeWeekMeta = useMemo(() => {
    return roadmap?.weeks.find((w) => w.week === activeWeek) ?? null;
  }, [roadmap, activeWeek]);

  const visibleDays = useMemo(() => {
    if (!roadmap) return [];
    const q = searchQuery.trim().toLowerCase();
    return roadmap.days.filter((d) => {
      const weekMatch = activeWeek === 0 ? true : d.week === activeWeek;
      const statusMatch = showIncompleteOnly ? !completedDayNumbers.includes(d.day) : true;
      const queryMatch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.topic.toLowerCase().includes(q) ||
        d.learningTask.toLowerCase().includes(q) ||
        d.practicalAssignment.toLowerCase().includes(q);
      return weekMatch && statusMatch && queryMatch;
    });
  }, [roadmap, activeWeek, showIncompleteOnly, completedDayNumbers, searchQuery]);

  if (!profile || !selectedCareer) {
    return (
      <EmptyPrerequisiteCard
        title="Select a Career Path First"
        description="Select your target career trajectory so CareerX can generate your tailored 30-day learning roadmap."
        ctaLabel="Go to Career Intelligence"
        onAction={onGoToCareers}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-cyan-300">
              Module 04 · Dynamic 30-Day Career Roadmap
            </p>
            <h1 className="font-display text-2xl font-bold text-white">
              30-Day Execution Plan: {selectedCareer.title}
            </h1>
            <p className="text-sm text-slate-300">
              Tailored to {profile.dailyHours} hrs/day · Weekly milestones, practical assignments
              &amp; curated resources
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {roadmap && onExportPlan && (
              <button
                type="button"
                onClick={onExportPlan}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                Export Plan (.md)
              </button>
            )}

            <button
              type="button"
              disabled={isLoading}
              onClick={onGenerateRoadmap}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {roadmap ? 'Adapt & Regenerate' : 'Generate 30-Day Plan'}
            </button>

            {roadmap && (
              <button
                type="button"
                onClick={onProceedToProjects}
                className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Project Architect
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>

        {roadmap && (
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-300">{roadmap.overview}</span>
              <span className="font-mono font-semibold text-cyan-300 tabular-nums shrink-0">
                {completedCount} / {totalDays} Days ({overallPercent}%)
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="30-day roadmap completion"
              aria-valuenow={overallPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {error && <ErrorAlert message={error} onRetry={onGenerateRoadmap} />}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Generating 30-day roadmap"
          className="space-y-4"
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="glass-surface skeleton-shimmer rounded-2xl p-6 h-28" />
          ))}
        </div>
      ) : !roadmap ? (
        <div className="glass-surface-elevated rounded-2xl p-10 text-center space-y-4">
          <Calendar className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Generate Your Personalised 30-Day Roadmap
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Gemini AI will schedule 4 weekly milestones and 30 daily hands-on tasks scaled to your{' '}
            {profile.dailyHours} hrs/day availability.
          </p>
          <button
            type="button"
            onClick={onGenerateRoadmap}
            className="group btn-primary-gradient inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            Generate 30-Day Roadmap
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      ) : (
        <>
          {/* Week Switcher & Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter roadmap by week"
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#0B1120] border border-slate-800"
            >
              {roadmap.weeks.map((wk) => {
                const wkDays = roadmap.days.filter((d) => d.week === wk.week);
                const wkDone = wkDays.filter((d) => completedDayNumbers.includes(d.day)).length;
                const selected = activeWeek === wk.week;
                return (
                  <button
                    key={wk.week}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveWeek(wk.week)}
                    className={`relative px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      selected ? 'text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="roadmap-week-tab"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">
                      Week {wk.week} ({wkDone}/{wkDays.length})
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                role="tab"
                aria-selected={activeWeek === 0}
                onClick={() => setActiveWeek(0)}
                className={`relative px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeWeek === 0 ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {activeWeek === 0 && (
                  <motion.span
                    layoutId="roadmap-week-tab"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 shadow-sm"
                  />
                )}
                <span className="relative z-10">All 30 Days</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial sm:w-60">
                <Search
                  className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search day or topic..."
                  aria-label="Search roadmap tasks"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] pl-9 pr-3 py-2 min-h-[40px] text-xs text-white placeholder:text-slate-400 focus:border-cyan-400"
                />
              </div>

              <button
                type="button"
                aria-pressed={showIncompleteOnly}
                onClick={() => setShowIncompleteOnly((prev) => !prev)}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showIncompleteOnly
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-200 hover:text-white'
                }`}
              >
                {showIncompleteOnly ? 'Showing Incomplete Only' : 'Filter: Incomplete Only'}
              </button>
            </div>
          </div>

          {/* Active Weekly Milestone Banner */}
          {activeWeekMeta && (
            <motion.div
              key={activeWeekMeta.week}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="glass-surface-elevated rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
            >
              <div className="md:col-span-8 space-y-1.5">
                <p className="text-xs font-mono text-cyan-300">
                  Week {activeWeekMeta.week} Milestone
                </p>
                <h2 className="font-display text-xl font-bold text-white">
                  {activeWeekMeta.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">{activeWeekMeta.objective}</p>
              </div>
              <div className="md:col-span-4 md:border-l md:border-slate-800 md:pl-6 space-y-1">
                <p className="text-xs font-medium text-violet-300">End-of-Week Deliverable</p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {activeWeekMeta.deliverable}
                </p>
              </div>
            </motion.div>
          )}

          {/* Daily Tasks List */}
          <div className="space-y-4">
            {visibleDays.length === 0 ? (
              <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-300">
                No tasks match your current filters. Switch weeks, clear search, or turn off the
                incomplete filter to review all days.
              </div>
            ) : (
              visibleDays.map((day) => {
                const isDone = completedDayNumbers.includes(day.day);
                return (
                  <article
                    key={day.day}
                    className={`card-interactive rounded-2xl p-5 ${
                      isDone
                        ? 'glass-surface border-emerald-500/35 opacity-90'
                        : 'glass-surface'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-3 flex-1">
                        {/* Clean unboxed metadata line */}
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                          <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                            Day {String(day.day).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="text-slate-300">Week {day.week}</span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="text-violet-300 font-medium">{day.topic}</span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="font-mono text-slate-300 tabular-nums">
                            {day.durationMinutes} min
                          </span>
                        </div>

                        <h3
                          className={`font-display text-lg font-semibold ${
                            isDone ? 'text-slate-300 line-through' : 'text-white'
                          }`}
                        >
                          {day.title}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/70">
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-slate-300">Learning Task</p>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {day.learningTask}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <p className="text-xs font-medium text-cyan-300">
                              Practical Assignment
                            </p>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {day.practicalAssignment}
                            </p>
                          </div>
                        </div>

                        {day.recommendedResources.length > 0 && (
                          <div className="pt-2 border-t border-slate-800/70 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 text-slate-300">
                              <BookOpen className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
                              Resources:
                            </span>
                            {day.recommendedResources.map((res, rIdx) =>
                              isSafeExternalUrl(res.url) ? (
                                <a
                                  key={rIdx}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
                                >
                                  <span>
                                    {res.title} ({res.type})
                                  </span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              ) : (
                                <span key={rIdx} className="text-slate-200">
                                  {res.title} · {res.type}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={isDone}
                          aria-label={
                            isDone
                              ? `Mark Day ${day.day} (${day.title}) incomplete`
                              : `Mark Day ${day.day} (${day.title}) complete`
                          }
                          onClick={() => onToggleDayCompleted(day.day)}
                          className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isDone
                              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/60 hover:text-white'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              Completed
                            </>
                          ) : (
                            <>
                              <Circle className="w-4 h-4" aria-hidden="true" />
                              Mark Complete
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
};
