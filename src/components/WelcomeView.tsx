import React from 'react';
import { ArrowRight, Compass, Cpu, Layers, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface WelcomeViewProps {
  onStartOnboarding: () => void;
  onStartWithDemoProfile: (preset: 'class10' | 'college') => void;
}

const PILLARS = [
  {
    id: 'pillar-dna',
    index: '01',
    accent: 'text-cyan-300',
    iconColor: 'text-cyan-400',
    icon: Compass,
    title: 'Student DNA & Career Fit',
    description:
      'Supports Class 10 through graduates to map interests and strengths into three tailored trajectories.',
  },
  {
    id: 'pillar-roadmap',
    index: '02',
    accent: 'text-violet-300',
    iconColor: 'text-violet-400',
    icon: Layers,
    title: 'Skill Gap & 30-Day Plan',
    description:
      'Benchmarks current skills against role expectations and compiles daily tasks and weekly milestones.',
  },
  {
    id: 'pillar-projects',
    index: '03',
    accent: 'text-blue-300',
    iconColor: 'text-blue-400',
    icon: Cpu,
    title: 'Projects, Radar & Identity',
    description:
      'Generates portfolio builds, tracks hackathons and internships, and coaches mock interviews.',
  },
  {
    id: 'pillar-agent',
    index: '04',
    accent: 'text-cyan-300',
    iconColor: 'text-cyan-400',
    icon: Sparkles,
    title: 'Agent & Readiness Tracking',
    description:
      'Context-aware AI mentoring that tracks completed days and adapts your next best action.',
  },
];

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  onStartOnboarding,
  onStartWithDemoProfile,
}) => {
  return (
    <div className="relative min-h-screen bg-[#060A16] ambient-mesh text-slate-100 flex flex-col overflow-x-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 ambient-grid" />

      <a
        href="#welcome-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-slate-950"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-800/80 bg-[#060A16]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#welcome-main"
            className="font-display text-xl font-bold tracking-tight text-white hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            CareerX
          </a>

          <nav
            aria-label="Platform highlights"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a
              href="#pillar-dna"
              className="nav-underline hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Student DNA
            </a>
            <a
              href="#pillar-roadmap"
              className="nav-underline hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              30-Day Roadmap
            </a>
            <a
              href="#pillar-projects"
              className="nav-underline hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Projects &amp; Radar
            </a>
            <a
              href="#pillar-agent"
              className="nav-underline hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Career Agent
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="btn-primary-gradient px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Workspace
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main
        id="welcome-main"
        tabIndex={-1}
        className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-6 py-10 lg:py-16 focus:outline-none"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs font-medium tracking-wide text-cyan-300">
              CareerOS Intelligence Platform · Class 10 to Engineering Graduates
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] [text-wrap:balance]">
              Navigate your career from{' '}
              <span className="bg-gradient-to-r from-violet-300 via-cyan-200 to-blue-300 bg-clip-text text-transparent">
                Student DNA
              </span>{' '}
              to execution.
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
                className="group btn-primary-gradient inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Build Your Student DNA
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onStartWithDemoProfile('class10')}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-700/80 bg-slate-900/70 text-sm font-medium text-slate-200 hover:border-cyan-400/60 hover:bg-slate-900 hover:text-white transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try Class 10 Demo
              </button>

              <button
                type="button"
                onClick={() => onStartWithDemoProfile('college')}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-700/80 bg-slate-900/60 text-sm font-medium text-slate-200 hover:border-cyan-400/60 hover:bg-slate-900 hover:text-white transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try B.Tech Demo
              </button>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span>End-to-End 9-Module Journey</span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span>Live Gemini AI Analysis</span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span>Persistent Session Progress</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.32, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="group relative h-full min-h-[300px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-slate-700/70 bg-gradient-to-br from-slate-900 via-[#0B1226] to-[#080D1C] shadow-2xl shadow-cyan-950/30">
              <img
                src="/src/assets/images/careerx_welcome_hero_1796269829349.jpg"
                alt="CareerX architectural intelligence prism visualizing career trajectory pathways"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#060A16] via-[#060A16]/30 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4 border-t border-white/5 bg-[#060A16]/55 backdrop-blur-md">
                <div>
                  <p className="text-xs font-medium text-cyan-300">Complete CareerOS Flow</p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    DNA → Fit → Skill Audit → 30-Day Plan → Projects → Prep
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-Column Architecture Strip */}
        <section
          aria-label="CareerX workflow overview"
          className="mt-14 pt-10 border-t border-slate-800/80"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.id}
                  id={pillar.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.24,
                    delay: 0.08 + idx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group glass-surface card-interactive rounded-xl p-5 space-y-2.5"
                >
                  <div
                    className={`flex items-center justify-between text-xs font-mono ${pillar.accent} tabular-nums`}
                  >
                    <span>{pillar.index}</span>
                    <Icon
                      className={`w-4 h-4 ${pillar.iconColor} transition-transform duration-200 group-hover:scale-110`}
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="font-display text-base font-semibold text-white">
                    {pillar.title}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{pillar.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
