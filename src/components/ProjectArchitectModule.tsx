import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Code2, RefreshCw } from 'lucide-react';
import type {
  CareerRecommendation,
  ProjectRecommendation,
  StudentProfile,
} from '../types/career';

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
      <div className="glass-surface rounded-2xl p-8 text-center space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Select a Career Path First
        </h2>
        <p className="text-sm text-slate-300 max-w-md mx-auto">
          Choose your target career path so Project Architect can design portfolio builds matched to
          your skill gaps.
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-900/80 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            {projects.length > 0 ? 'Regenerate Projects' : 'Architect Projects'}
          </button>

          {projects.length > 0 && (
            <button
              type="button"
              onClick={onProceedToAgent}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-xs font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Identity & Interview Prep
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 flex items-center justify-between gap-4 text-sm text-rose-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onGenerateProjects}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-medium text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass-surface rounded-2xl p-6 h-52 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-4">
          <Code2 className="w-8 h-8 text-cyan-400 mx-auto" />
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white cursor-pointer"
          >
            Generate Project Blueprints
            <ArrowRight className="w-4 h-4" />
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
                ? Math.round((doneCount / project.milestones.length) * 100)
                : 0;

            return (
              <article
                key={project.id}
                className={`rounded-2xl p-6 space-y-5 transition-all ${
                  isActive ? 'glass-surface-elevated ring-1 ring-cyan-400/60' : 'glass-surface'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                      <span className="font-mono text-cyan-300">0{index + 1}</span>
                      <span className="text-slate-600">·</span>
                      <span className="font-medium text-violet-300">{project.difficulty}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400">{project.estimatedDuration}</span>
                      <span className="text-slate-600">·</span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        {doneCount}/{project.milestones.length} milestones ({pct}%)
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-white">{project.title}</h2>
                    <p className="text-sm text-slate-300 leading-relaxed">{project.tagline}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectActiveProject(project.id)}
                    className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                    <p className="text-slate-400 font-medium mb-1">Recommended Tech Stack</p>
                    <p className="font-mono text-cyan-200 leading-relaxed">
                      {project.techStack.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium mb-1">Skill Gaps Addressed</p>
                    <p className="text-slate-200 leading-relaxed">
                      {project.skillGapsAddressed.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Objectives */}
                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  <p className="text-xs font-medium text-slate-400">Core Engineering Objectives</p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-slate-300">
                    {project.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-cyan-400 mt-0.5 tabular-nums">
                          {idx + 1}.
                        </span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Implementation Milestones */}
                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-300">
                      Implementation Milestones
                    </p>
                    <div className="w-32 h-1.5 rounded-full bg-slate-800 overflow-hidden">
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
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {ms.description}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleMilestone(ms.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isDone
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-400/50 hover:text-white'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Done
                              </>
                            ) : (
                              <>
                                <Circle className="w-3.5 h-3.5" />
                                Complete
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
