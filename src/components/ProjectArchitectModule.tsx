import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Code2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import type {
  CareerRecommendation,
  ProjectRecommendation,
  StudentProfile,
} from '../types/career';
import { EmptyPrerequisiteCard, ErrorAlert } from './ui/ModuleFeedback';

interface ProjectArchitectModuleProps {
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  projects: ProjectRecommendation[];
  activeProjectId: string | null;
  completedMilestoneIds: string[];
  isLoading: boolean;
  error: string | null;
  onGenerateProjects: () => Promise<void>;
  onSelectActiveProject: (projectId: string) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onProceedToAgent: () => void;
  onGoToCareers: () => void;
}

export const ProjectArchitectModule: React.FC<ProjectArchitectModuleProps> = ({
  profile,
  selectedCareer,
  projects,
  activeProjectId,
  completedMilestoneIds,
  isLoading,
  error,
  onGenerateProjects,
  onSelectActiveProject,
  onToggleMilestone,
  onProceedToAgent,
  onGoToCareers,
}) => {
  if (!profile || !selectedCareer) {
    return (
      <EmptyPrerequisiteCard
        title="Select a Career Path First"
        description="Choose your target career path so Project Architect can design portfolio builds matched to your skill gaps."
        ctaLabel="Go to Career Intelligence"
        onAction={onGoToCareers}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-cyan-300">Module 05 · Project Architect</p>
          <h1 className="font-display text-2xl font-bold text-white">
            Portfolio Builds for {selectedCareer.title}
          </h1>
          <p className="text-sm text-slate-300">
            Progressive real-world builds engineered to close your exact skill gaps
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isLoading}
            onClick={onGenerateProjects}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {projects.length > 0 ? 'Regenerate Projects' : 'Architect Projects'}
          </button>

          {projects.length > 0 && (
            <button
              type="button"
              onClick={onProceedToAgent}
              className="group btn-primary-gradient inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Identity &amp; Interview Prep
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={onGenerateProjects} />}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Architecting portfolio projects"
          className="space-y-6"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass-surface skeleton-shimmer rounded-2xl p-6 h-52" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-surface-elevated rounded-2xl p-10 text-center space-y-4">
          <Code2 className="w-8 h-8 text-cyan-400 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Generate Custom Portfolio Blueprints
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Gemini AI will architect three progressive projects—Foundation, Intermediate, and
            Capstone—with tech stacks and milestone checklists.
          </p>
          <button
            type="button"
            onClick={onGenerateProjects}
            className="group btn-primary-gradient inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            Generate Project Blueprints
            <ArrowRight
              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {projects.map((project, index) => {
            const isActive = project.id === activeProjectId;
            const doneCount = project.milestones.filter((m) =>
              completedMilestoneIds.includes(m.id)
            ).length;
            const pct =
              project.milestones.length > 0
                ? Math.min(100, Math.round((doneCount / project.milestones.length) * 100))
                : 0;

            return (
              <motion.article
                key={project.id}
                aria-current={isActive ? 'true' : undefined}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: index * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`card-interactive rounded-2xl p-6 space-y-5 ${
                  isActive
                    ? 'glass-surface-elevated ring-1 ring-cyan-400/65 shadow-xl shadow-cyan-950/30'
                    : 'glass-surface'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span className="font-mono text-cyan-300">0{index + 1}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="font-medium text-violet-300">{project.difficulty}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-300">{project.estimatedDuration}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="font-mono text-slate-200 tabular-nums">
                        {doneCount}/{project.milestones.length} milestones ({pct}%)
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-white">{project.title}</h2>
                    <p className="text-sm text-slate-300 leading-relaxed">{project.tagline}</p>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectActiveProject(project.id)}
                    className={`px-4 py-2 min-h-[40px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white'
                    }`}
                  >
                    {isActive ? 'Active Focus Build' : 'Set as Active Build'}
                  </button>
                </div>

                {/* Tech stack & gaps addressed */}
                <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-slate-300 font-medium mb-1">Recommended Tech Stack</p>
                    <p className="font-mono text-cyan-200 leading-relaxed">
                      {project.techStack.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-300 font-medium mb-1">Skill Gaps Addressed</p>
                    <p className="text-slate-200 leading-relaxed">
                      {project.skillGapsAddressed.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Objectives */}
                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  <p className="text-xs font-medium text-slate-300">Core Engineering Objectives</p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-slate-200">
                    {project.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-cyan-400 mt-0.5 tabular-nums"
                        >
                          {idx + 1}.
                        </span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Implementation Milestones */}
                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-medium text-slate-200">
                      Implementation Milestones
                    </p>
                    <div
                      role="progressbar"
                      aria-label={`${project.title} milestone progress`}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="w-32 h-1.5 rounded-full bg-slate-800 overflow-hidden"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {project.milestones.map((ms) => {
                      const isDone = completedMilestoneIds.includes(ms.id);
                      return (
                        <div
                          key={ms.id}
                          className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <div className="space-y-0.5">
                            <p
                              className={`text-sm font-medium ${
                                isDone ? 'line-through text-slate-400' : 'text-white'
                              }`}
                            >
                              {ms.title}
                            </p>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {ms.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            aria-pressed={isDone}
                            aria-label={
                              isDone
                                ? `Mark milestone ${ms.title} incomplete`
                                : `Mark milestone ${ms.title} complete`
                            }
                            onClick={() => onToggleMilestone(ms.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isDone
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50 hover:text-white'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Done
                              </>
                            ) : (
                              <>
                                <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                                Complete
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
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
