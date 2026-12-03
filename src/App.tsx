import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  CalendarDays,
  Check,
  Code2,
  Compass,
  Dna,
  FileBadge2,
  Layers,
  Menu,
  Radar,
  RotateCcw,
  X,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ModuleSkeleton } from './components/ui/ModuleFeedback';
import { useCareerWorkspace } from './hooks/useCareerWorkspace';
import { generateCareerPlanMarkdown } from './lib/careerAnalytics';
import type { CareerRecommendation, ModuleId, OpportunityItem } from './types/career';

const WelcomeView = lazy(() =>
  import('./components/WelcomeView').then((m) => ({ default: m.WelcomeView }))
);
const StudentDnaModule = lazy(() =>
  import('./components/StudentDnaModule').then((m) => ({ default: m.StudentDnaModule }))
);
const CareerIntelligenceModule = lazy(() =>
  import('./components/CareerIntelligenceModule').then((m) => ({
    default: m.CareerIntelligenceModule,
  }))
);
const SkillGapModule = lazy(() =>
  import('./components/SkillGapModule').then((m) => ({ default: m.SkillGapModule }))
);
const RoadmapModule = lazy(() =>
  import('./components/RoadmapModule').then((m) => ({ default: m.RoadmapModule }))
);
const ProjectArchitectModule = lazy(() =>
  import('./components/ProjectArchitectModule').then((m) => ({ default: m.ProjectArchitectModule }))
);
const OpportunityRadarModule = lazy(() =>
  import('./components/OpportunityRadarModule').then((m) => ({
    default: m.OpportunityRadarModule,
  }))
);
const IdentityStudioModule = lazy(() =>
  import('./components/IdentityStudioModule').then((m) => ({ default: m.IdentityStudioModule }))
);
const CareerAgentModule = lazy(() =>
  import('./components/CareerAgentModule').then((m) => ({ default: m.CareerAgentModule }))
);
const ProgressIntelligenceModule = lazy(() =>
  import('./components/ProgressIntelligenceModule').then((m) => ({
    default: m.ProgressIntelligenceModule,
  }))
);

interface NavModuleItem {
  id: ModuleId;
  index: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_MODULES: NavModuleItem[] = [
  { id: 'dna', index: '01', label: 'Student DNA', icon: Dna },
  { id: 'careers', index: '02', label: 'Career Intelligence', icon: Compass },
  { id: 'skills', index: '03', label: 'Skill Gap Analyser', icon: Layers },
  { id: 'roadmap', index: '04', label: '30-Day Roadmap', icon: CalendarDays },
  { id: 'projects', index: '05', label: 'Project Architect', icon: Code2 },
  { id: 'opportunities', index: '06', label: 'Opportunity Radar', icon: Radar },
  { id: 'identity', index: '07', label: 'Identity & Interviews', icon: FileBadge2 },
  { id: 'agent', index: '08', label: 'AI Career Agent', icon: Bot },
  { id: 'progress', index: '09', label: 'Progress Intelligence', icon: BarChart3 },
];

export default function App() {
  const {
    workspace,
    selectedCareer,
    showWelcome,
    setShowWelcome,
    activeModule,
    navigateModule,
    statusAnnouncement,
    loadingCareers,
    careersError,
    loadingSkillGap,
    skillGapError,
    loadingRoadmap,
    roadmapError,
    loadingProjects,
    projectsError,
    loadingIdentity,
    identityError,
    loadingAgent,
    agentError,
    loadingInsight,
    insightError,
    handleSaveProfile,
    handleRunCareerRecommendations,
    handleSelectCareer,
    handleAnalyzeSkillGap,
    handleToggleSkillAcquired,
    handleGenerateRoadmap,
    handleToggleDayCompleted,
    handleGenerateProjects,
    handleSelectProject,
    handleToggleMilestone,
    handleUpdateOpportunityStatus,
    handleGenerateIdentityKit,
    handleEvaluateInterview,
    handleSendAgentMessage,
    handleClearChat,
    handleRefreshAdaptiveInsight,
    handleResetWorkspace,
  } = useCareerWorkspace();

  const [prefillPreset, setPrefillPreset] = useState<'class10' | 'college' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingAgentDraft, setPendingAgentDraft] = useState<string | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  const activeNavMeta = NAV_MODULES.find((m) => m.id === activeModule) ?? NAV_MODULES[0];

  // Update document title for screen readers & tabs
  useEffect(() => {
    if (showWelcome) {
      document.title = 'CareerX – Your Personal Career Intelligence';
    } else {
      document.title = `${activeNavMeta.index}. ${activeNavMeta.label} · CareerX`;
    }
  }, [showWelcome, activeNavMeta]);

  // Mobile drawer keyboard Escape & focus management
  useEffect(() => {
    if (!mobileMenuOpen) return;
    mobileCloseBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        mobileMenuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const closeMobileDrawer = () => {
    setMobileMenuOpen(false);
    mobileMenuBtnRef.current?.focus();
  };

  const navigateTo = (id: ModuleId) => {
    navigateModule(id);
    setMobileMenuOpen(false);
  };

  const handleSelectCareerFromCard = (career: CareerRecommendation) => {
    handleSelectCareer(career.id);
  };

  const handleProceedToSkillGap = async () => {
    navigateTo('skills');
    if (!workspace.skillGap && workspace.profile && selectedCareer) {
      await handleAnalyzeSkillGap();
    }
  };

  const handleProceedToRoadmap = async () => {
    navigateTo('roadmap');
    if (!workspace.roadmap && workspace.profile && selectedCareer) {
      await handleGenerateRoadmap();
    }
  };

  const handleProceedToProjects = async () => {
    navigateTo('projects');
    if (workspace.projects.length === 0 && workspace.profile && selectedCareer) {
      await handleGenerateProjects();
    }
  };

  const handleAskAgentAboutOpportunity = (opp: OpportunityItem) => {
    setPendingAgentDraft(
      `Evaluate my eligibility and best preparation strategy for "${opp.title}" (${opp.category} by ${opp.organizer}). What from my current Student DNA and projects should I highlight?`
    );
    navigateTo('agent');
  };

  const handleExportPlan = () => {
    const markdown = generateCareerPlanMarkdown(workspace, selectedCareer);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (workspace.profile?.name ?? 'careerx')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    a.download = `${slug || 'careerx'}-career-plan.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const onResetClick = async () => {
    setPrefillPreset(null);
    setMobileMenuOpen(false);
    await handleResetWorkspace();
  };

  if (showWelcome) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<div className="min-h-screen bg-[#060A16]" />}>
          <WelcomeView
            onStartOnboarding={() => {
              setPrefillPreset(null);
              navigateModule('dna');
              setShowWelcome(false);
            }}
            onStartWithDemoProfile={(preset) => {
              setPrefillPreset(preset);
              navigateModule('dna');
              setShowWelcome(false);
            }}
          />
        </Suspense>
      </MotionConfig>
    );
  }

  const isModuleCompleted = (id: ModuleId): boolean => {
    switch (id) {
      case 'dna':
        return Boolean(workspace.profile);
      case 'careers':
        return Boolean(workspace.selectedCareerId);
      case 'skills':
        return Boolean(workspace.skillGap);
      case 'roadmap':
        return workspace.completedDayNumbers.length > 0;
      case 'projects':
        return workspace.completedMilestoneIds.length > 0;
      case 'opportunities':
        return Object.values(workspace.opportunityStatuses).some((s) => s !== 'None');
      case 'identity':
        return Boolean(workspace.identityKit);
      case 'agent':
        return workspace.chatHistory.length > 0;
      default:
        return false;
    }
  };

  const completedModulesCount = NAV_MODULES.slice(0, 8).filter((m) =>
    isModuleCompleted(m.id)
  ).length;
  const journeyPercent = Math.round((completedModulesCount / 8) * 100);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#060A16] ambient-mesh text-slate-100 flex">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 ambient-grid" />

        {/* Skip to Main Content */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-slate-950"
        >
          Skip to main content
        </a>

        {/* Polite screen-reader announcements */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {statusAnnouncement || `Viewing ${activeNavMeta.index}. ${activeNavMeta.label}`}
        </div>

        {/* Desktop Sidebar */}
        <aside
          aria-label="Workspace navigation"
          className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#070C1A]/95 backdrop-blur-xl z-30"
        >
          <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              className="font-display text-xl font-bold tracking-tight text-white hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              CareerX
            </button>
          </div>

          <nav aria-label="CareerX Modules" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {NAV_MODULES.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              const done = isModuleCompleted(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[42px] rounded-xl text-left text-sm font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/28 via-blue-600/22 to-cyan-500/20 border border-cyan-400/45 shadow-sm shadow-cyan-950/30"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon
                      aria-hidden="true"
                      className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                        isActive ? 'text-cyan-300' : 'text-slate-300'
                      }`}
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </span>
                  {done ? (
                    <Check
                      aria-label="completed"
                      className="relative z-10 w-3.5 h-3.5 text-emerald-400 shrink-0"
                    />
                  ) : (
                    <span className="relative z-10 font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                      {item.index}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Student DNA Footer */}
          <div className="p-4 border-t border-slate-800/80 space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>Journey Progress</span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {completedModulesCount}/8
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${journeyPercent}%` }}
                />
              </div>
            </div>

            {workspace.profile ? (
              <div className="pt-2 border-t border-slate-800/70 space-y-1">
                <p className="text-sm font-semibold text-white truncate">
                  {workspace.profile.name}
                </p>
                <p className="text-xs text-slate-300 truncate">
                  {workspace.profile.currentYear} · {workspace.profile.collegeAndBranch}
                </p>
                {selectedCareer && (
                  <p className="text-xs text-cyan-300 truncate">{selectedCareer.title}</p>
                )}
              </div>
            ) : (
              <p className="pt-2 border-t border-slate-800/70 text-xs text-slate-300">
                Student DNA not saved yet
              </p>
            )}

            <button
              type="button"
              onClick={() => void onResetClick()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-800 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-900/60 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Session
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation"
            className="fixed inset-0 z-50 lg:hidden flex"
          >
            <div
              aria-hidden="true"
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={closeMobileDrawer}
            />
            <aside className="animate-drawer-in relative w-72 max-w-[85vw] bg-[#070C1A] border-r border-slate-800 flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-white">CareerX</span>
              <button
                ref={mobileCloseBtnRef}
                type="button"
                onClick={closeMobileDrawer}
                aria-label="Close navigation"
                className="p-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile CareerX Modules" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_MODULES.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-violet-600/25 text-white border border-cyan-400/40'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => void onResetClick()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border border-slate-800 text-xs font-medium text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Session
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#060A16]/80 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                ref={mobileMenuBtnRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden p-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-800 text-slate-200 hover:text-white cursor-pointer"
              >
                <Menu className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 text-sm truncate">
                <span className="text-slate-300 hidden sm:inline">CareerX</span>
                <span aria-hidden="true" className="text-slate-400 hidden sm:inline">
                  /
                </span>
                <span className="font-display font-semibold text-white truncate">
                  {activeNavMeta.index}. {activeNavMeta.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {activeModule !== 'agent' && (
                <button
                  type="button"
                  onClick={() => navigateTo('agent')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-slate-700/80 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  AI Career Agent
                </button>
              )}
              {activeModule !== 'progress' && (
                <button
                  type="button"
                  onClick={() => navigateTo('progress')}
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl btn-primary-gradient text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Progress Dashboard
                </button>
              )}
            </div>
          </div>
        </header>

        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 focus:outline-none"
        >
          <ErrorBoundary resetKey={activeModule}>
            <Suspense fallback={<ModuleSkeleton />}>
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
              {activeModule === 'dna' && (
                <StudentDnaModule
                  profile={workspace.profile}
                  prefillPreset={prefillPreset}
                  onSaveProfile={async (prof, autoRec) => {
                    setPrefillPreset(null);
                    await handleSaveProfile(prof, autoRec);
                  }}
                  isGeneratingCareers={loadingCareers}
                  apiError={careersError}
                />
              )}

              {activeModule === 'careers' && (
                <CareerIntelligenceModule
                  profile={workspace.profile}
                  recommendations={workspace.recommendations}
                  selectedCareerId={workspace.selectedCareerId}
                  isLoading={loadingCareers}
                  error={careersError}
                  onGenerateRecommendations={() =>
                    workspace.profile
                      ? handleRunCareerRecommendations(workspace.profile)
                      : Promise.resolve()
                  }
                  onSelectCareer={handleSelectCareerFromCard}
                  onProceedToSkillGap={handleProceedToSkillGap}
                  onGoToDna={() => navigateTo('dna')}
                />
              )}

              {activeModule === 'skills' && (
                <SkillGapModule
                  profile={workspace.profile}
                  selectedCareer={selectedCareer}
                  skillGap={workspace.skillGap}
                  acquiredSkillIds={workspace.acquiredSkillIds}
                  isLoading={loadingSkillGap}
                  error={skillGapError}
                  onRunSkillGap={handleAnalyzeSkillGap}
                  onToggleAcquiredSkill={handleToggleSkillAcquired}
                  onProceedToRoadmap={handleProceedToRoadmap}
                  onGoToCareers={() => navigateTo('careers')}
                />
              )}

              {activeModule === 'roadmap' && (
                <RoadmapModule
                  profile={workspace.profile}
                  selectedCareer={selectedCareer}
                  roadmap={workspace.roadmap}
                  completedDayNumbers={workspace.completedDayNumbers}
                  isLoading={loadingRoadmap}
                  error={roadmapError}
                  onGenerateRoadmap={handleGenerateRoadmap}
                  onToggleDayCompleted={handleToggleDayCompleted}
                  onExportPlan={handleExportPlan}
                  onProceedToProjects={handleProceedToProjects}
                  onGoToCareers={() => navigateTo('careers')}
                />
              )}

              {activeModule === 'projects' && (
                <ProjectArchitectModule
                  profile={workspace.profile}
                  selectedCareer={selectedCareer}
                  projects={workspace.projects}
                  activeProjectId={workspace.activeProjectId}
                  completedMilestoneIds={workspace.completedMilestoneIds}
                  isLoading={loadingProjects}
                  error={projectsError}
                  onGenerateProjects={handleGenerateProjects}
                  onSelectActiveProject={handleSelectProject}
                  onToggleMilestone={handleToggleMilestone}
                  onProceedToAgent={() => navigateTo('identity')}
                  onGoToCareers={() => navigateTo('careers')}
                />
              )}

              {activeModule === 'opportunities' && (
                <OpportunityRadarModule
                  profile={workspace.profile}
                  opportunityStatuses={workspace.opportunityStatuses}
                  onUpdateStatus={handleUpdateOpportunityStatus}
                  onAskAgentAboutOpportunity={handleAskAgentAboutOpportunity}
                />
              )}

              {activeModule === 'identity' && (
                <IdentityStudioModule
                  profile={workspace.profile}
                  selectedCareer={selectedCareer}
                  identityKit={workspace.identityKit}
                  evaluations={workspace.interviewEvaluations ?? {}}
                  isLoadingKit={loadingIdentity}
                  kitError={identityError}
                  onGenerateIdentityKit={handleGenerateIdentityKit}
                  onEvaluateAnswer={({ questionId, question, answer }) =>
                    handleEvaluateInterview(questionId, question, answer)
                  }
                  onProceedToAgent={() => navigateTo('agent')}
                  onGoToCareers={() => navigateTo('careers')}
                />
              )}

              {activeModule === 'agent' && (
                <CareerAgentModule
                  profile={workspace.profile}
                  selectedCareer={selectedCareer}
                  skillGap={workspace.skillGap}
                  acquiredSkillIds={workspace.acquiredSkillIds}
                  completedDayNumbers={workspace.completedDayNumbers}
                  projects={workspace.projects}
                  completedMilestoneIds={workspace.completedMilestoneIds}
                  opportunityStatuses={workspace.opportunityStatuses}
                  completedInterviewCount={
                    Object.keys(workspace.interviewEvaluations ?? {}).length
                  }
                  chatHistory={workspace.chatHistory}
                  pendingDraftPrompt={pendingAgentDraft}
                  isSending={loadingAgent}
                  error={agentError}
                  onClearPendingDraft={() => setPendingAgentDraft(null)}
                  onSendMessage={handleSendAgentMessage}
                  onClearChat={handleClearChat}
                  onProceedToProgress={() => navigateTo('progress')}
                />
              )}

              {activeModule === 'progress' && (
                <ProgressIntelligenceModule
                  workspace={workspace}
                  profile={workspace.profile}
                  selectedCareer={selectedCareer}
                  skillGap={workspace.skillGap}
                  acquiredSkillIds={workspace.acquiredSkillIds}
                  roadmap={workspace.roadmap}
                  completedDayNumbers={workspace.completedDayNumbers}
                  projects={workspace.projects}
                  completedMilestoneIds={workspace.completedMilestoneIds}
                  interviewEvaluations={workspace.interviewEvaluations ?? {}}
                  opportunityStatuses={workspace.opportunityStatuses}
                  adaptiveInsight={workspace.adaptiveInsight}
                  isLoadingInsight={loadingInsight}
                  insightError={insightError}
                  onRefreshInsight={handleRefreshAdaptiveInsight}
                  onExportPlan={handleExportPlan}
                  onNavigateModule={(mod) => navigateTo(mod)}
                />
              )}
              </motion.div>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
    </MotionConfig>
  );
}
