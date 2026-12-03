import React from 'react';
import { ArrowRight, Compass, Cpu, Layers, Sparkles } from 'lucide-react';

interface WelcomeViewProps {
  onStartOnboarding: () => void;
  onStartWithDemoProfile: (preset: 'class10' | 'college') => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  onStartOnboarding,
  onStartWithDemoProfile,
}) => {
  return (
    <div className="min-h-screen bg-[#060A16] ambient-mesh text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-800/80 bg-[#060A16]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            CareerX
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a
              href="#workflow"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Student DNA
            </a>
            <a
              href="#workflow"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Career Engine
            </a>
            <a
              href="#workflow"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              30-Day Roadmap
            </a>
            <a
              href="#workflow"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Career Agent
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              Launch Workspace
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main id="top" className="flex-1 mx-auto w-full max-w-7xl px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="text-xs font-medium tracking-wide text-cyan-300">
              CareerOS Intelligence Platform · Class 10 to Engineering Graduates
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
              Navigate your career from Student DNA to execution.
            </h1>

            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              CareerX maps your academic stage, skills, and daily learning budget into precision
              career paths, measurable skill gap audits, a 30-day roadmap, portfolio builds,
              interview prep, and an adaptive AI Career Agent.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onStartOnboarding}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-sm font-semibold text-white shadow-lg shadow-blue-950/50 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                Build Your Student DNA
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onStartWithDemoProfile('class10')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-700/80 bg-slate-900/70 text-sm font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                Try Class 10 Demo
              </button>

              <button
                type="button"
                onClick={() => onStartWithDemoProfile('college')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-800 bg-slate-900/50 text-sm font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                Try B.Tech Demo
              </button>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>End-to-End 9-Module Journey</span>
              <span aria-hidden="true">·</span>
              <span>Live Gemini AI Analysis</span>
              <span aria-hidden="true">·</span>
              <span>Persistent Session Progress</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0B1226] to-[#080D1C]">
              <img
                src="/src/assets/images/careerx_welcome_hero_1796269829349.jpg"
                alt="CareerX architectural intelligence prism visualizing career trajectory pathways"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060A16] via-[#060A16]/25 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-cyan-300">Complete CareerOS Flow</p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    DNA → Fit → Skill Audit → 30-Day Plan → Projects → Prep
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Architecture Strip */}
        <section id="workflow" className="mt-14 pt-10 border-t border-slate-800/80">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-surface rounded-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-cyan-300 tabular-nums">
                <span>01</span>
                <Compass className="w-4 h-4 text-cyan-400" />
              </div>
              <h2 className="font-display text-base font-semibold text-white">
                Student DNA & Career Fit
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Supports Class 10 through graduates to map interests and strengths into three
                tailored trajectories.
              </p>
            </div>

            <div className="glass-surface rounded-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-violet-300 tabular-nums">
                <span>02</span>
                <Layers className="w-4 h-4 text-violet-400" />
              </div>
              <h2 className="font-display text-base font-semibold text-white">
                Skill Gap & 30-Day Plan
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Benchmarks current skills against role expectations and compiles daily tasks and
                weekly milestones.
              </p>
            </div>

            <div className="glass-surface rounded-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-blue-300 tabular-nums">
                <span>03</span>
                <Cpu className="w-4 h-4 text-blue-400" />
              </div>
              <h2 className="font-display text-base font-semibold text-white">
                Projects, Radar & Identity
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Generates portfolio builds, tracks hackathons and internships, and coaches mock
                interviews.
              </p>
            </div>

            <div className="glass-surface rounded-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-cyan-300 tabular-nums">
                <span>04</span>
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
              <h2 className="font-display text-base font-semibold text-white">
                Agent & Progress Telemetry
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Context-aware AI mentoring that tracks completed days and adapts your next best
                action.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
