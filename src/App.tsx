import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { CareerAgentModule } from './components/CareerAgentModule';
import { CareerIntelligenceModule } from './components/CareerIntelligenceModule';
import { IdentityStudioModule } from './components/IdentityStudioModule';
import { OpportunityRadarModule } from './components/OpportunityRadarModule';
import { ProgressIntelligenceModule } from './components/ProgressIntelligenceModule';
import { ProjectArchitectModule } from './components/ProjectArchitectModule';
import { RoadmapModule } from './components/RoadmapModule';
import { SkillGapModule } from './components/SkillGapModule';
import { StudentDnaModule } from './components/StudentDnaModule';
import { WelcomeView } from './components/WelcomeView';
import {
  createEmptyWorkspace,
  evaluateMockInterview,
  fetchWorkspaceFromServer,
  generateAdaptiveInsight,
  generateCareerRecommendations,
  generateCareerRoadmap,
  generateIdentityKit,
  generateProjectRecommendations,
  generateSkillGapAnalysis,
  getOrCreateSessionId,
  loadWorkspaceLocally,
  persistWorkspaceToServer,
  resetWorkspaceOnServer,
  sendAgentChatMessage,
} from './lib/api';
import type {
  ApplicationStatus,
  CareerRecommendation,
  CareerWorkspaceState,
  ModuleId,
  OpportunityItem,
  StudentProfile,
} from './types/career';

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
  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => {
    const local = loadWorkspaceLocally(sessionId);
    return local ?? createEmptyWorkspace(sessionId);
  });

  const [hasEnteredWorkspace, setHasEnteredWorkspace] = useState<boolean>(() => {
    const local = loadWorkspaceLocally(sessionId);
    return Boolean(local?.profile);
  });
  const [prefillPreset, setPrefillPreset] = useState<'class10' | 'college' | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>(() => {
    const local = loadWorkspaceLocally(sessionId);
    if (!local?.profile) return 'dna';
    if (!local.selectedCareerId) return 'careers';
    return 'progress';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingAgentDraft, setPendingAgentDraft] = useState<string | null>(null);

  // Loading & Error states per AI module
  const [loadingCareers, setLoadingCareers] = useState(false);
  const [careersError, setCareersError] = useState<string | null>(null);

  const [loadingSkillGap, setLoadingSkillGap] = useState(false);
  const [skillGapError, setSkillGapError] = useState<string | null>(null);

  const [loadingRoadmap, setLoadingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [loadingIdentity, setLoadingIdentity] = useState(false);
  const [identityError, setIdentityError] = useState<string | null>(null);

  const [loadingAgent, setLoadingAgent] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  const [loadingInsight, setLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchWorkspaceFromServer(sessionId)
      .then((serverState) => {
        if (!active || !serverState) return;
        setWorkspace((prev) => {
          if (!prev.profile && serverState.profile) {
            setHasEnteredWorkspace(true);
            return serverState;
          }
          return prev;
        });
      })
      .catch(() => {
        // Offline or server unavailable; local state stays intact
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const updateWorkspace = useCallback(
    (updater: (prev: CareerWorkspaceState) => CareerWorkspaceState) => {
      setWorkspace((prev) => {
        const next = updater(prev);
        void persistWorkspaceToServer(next);
        return next;
      });
    },
    []
  );

  const selectedCareer = useMemo(() => {
    return (
      workspace.recommendations.find((c) => c.id === workspace.selectedCareerId) ?? null
    );
  }, [workspace.recommendations, workspace.selectedCareerId]);

  const handleRunCareerRecommendations = useCallback(
    async (targetProfile: StudentProfile) => {
      setLoadingCareers(true);
      setCareersError(null);
      try {
        const recs = await generateCareerRecommendations(targetProfile);
        updateWorkspace((prev) => ({
          ...prev,
          recommendations: recs,
          selectedCareerId: recs[0]?.id ?? null,
          skillGap: null,
          acquiredSkillIds: [],
          roadmap: null,
          completedDayNumbers: [],
          projects: [],
          activeProjectId: null,
          completedMilestoneIds: [],
          identityKit: null,
          adaptiveInsight: null,
        }));
      } catch (err) {
        setCareersError(
          err instanceof Error ? err.message : 'Unable to generate career recommendations.'
        );
      } finally {
        setLoadingCareers(false);
      }
    },
    [updateWorkspace]
  );

  const handleSaveProfile = async (newProfile: StudentProfile, autoRecommend: boolean) => {
    updateWorkspace((prev) => ({
      ...prev,
      profile: newProfile,
    }));
    setPrefillPreset(null);

    if (autoRecommend) {
      setActiveModule('careers');
      await handleRunCareerRecommendations(newProfile);
    }
  };

  const handleRunSkillGap = useCallback(
    async (profileArg?: StudentProfile | null, careerArg?: CareerRecommendation | null) => {
      const targetProfile = profileArg ?? workspace.profile;
      const targetCareer = careerArg ?? selectedCareer;
      if (!targetProfile || !targetCareer) return;

      setLoadingSkillGap(true);
      setSkillGapError(null);
      try {
        const analysis = await generateSkillGapAnalysis(targetProfile, targetCareer);
        updateWorkspace((prev) => ({
          ...prev,
          skillGap: analysis,
          acquiredSkillIds: [],
        }));
      } catch (err) {
        setSkillGapError(
          err instanceof Error ? err.message : 'Unable to analyse skill gaps.'
        );
      } finally {
        setLoadingSkillGap(false);
      }
    },
    [workspace.profile, selectedCareer, updateWorkspace]
  );

  const handleSelectCareer = (career: CareerRecommendation) => {
    const isChanging = career.id !== workspace.selectedCareerId;
    updateWorkspace((prev) => ({
      ...prev,
      selectedCareerId: career.id,
      ...(isChanging
        ? {
            skillGap: null,
            acquiredSkillIds: [],
            roadmap: null,
            completedDayNumbers: [],
            projects: [],
            activeProjectId: null,
            completedMilestoneIds: [],
            identityKit: null,
            adaptiveInsight: null,
          }
        : {}),
    }));
  };

  const handleProceedToSkillGap = async () => {
    setActiveModule('skills');
    if (!workspace.skillGap && workspace.profile && selectedCareer) {
      await handleRunSkillGap(workspace.profile, selectedCareer);
    }
  };

  const handleToggleAcquiredSkill = (skillId: string) => {
    updateWorkspace((prev) => {
      const exists = prev.acquiredSkillIds.includes(skillId);
      return {
        ...prev,
        acquiredSkillIds: exists
          ? prev.acquiredSkillIds.filter((id) => id !== skillId)
          : [...prev.acquiredSkillIds, skillId],
      };
    });
  };

  const handleGenerateRoadmap = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    setLoadingRoadmap(true);
    setRoadmapError(null);
    try {
      const acquiredNames =
        workspace.skillGap?.missingSkills
          .filter((m) => workspace.acquiredSkillIds.includes(m.id))
          .map((m) => m.name) ?? [];
      const generated = await generateCareerRoadmap(
        workspace.profile,
        selectedCareer,
        workspace.skillGap,
        acquiredNames
      );
      updateWorkspace((prev) => ({
        ...prev,
        roadmap: generated,
        completedDayNumbers: [],
      }));
    } catch (err) {
      setRoadmapError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
    } finally {
      setLoadingRoadmap(false);
    }
  }, [
    workspace.profile,
    selectedCareer,
    workspace.skillGap,
    workspace.acquiredSkillIds,
    updateWorkspace,
  ]);

  const handleProceedToRoadmap = async () => {
    setActiveModule('roadmap');
    if (!workspace.roadmap && workspace.profile && selectedCareer) {
      await handleGenerateRoadmap();
    }
  };

  const handleToggleDayCompleted = (dayNumber: number) => {
    updateWorkspace((prev) => {
      const exists = prev.completedDayNumbers.includes(dayNumber);
      return {
        ...prev,
        completedDayNumbers: exists
          ? prev.completedDayNumbers.filter((d) => d !== dayNumber)
          : [...prev.completedDayNumbers, dayNumber].sort((a, b) => a - b),
      };
    });
  };

  const handleGenerateProjects = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    setLoadingProjects(true);
    setProjectsError(null);
    try {
      const generated = await generateProjectRecommendations(
        workspace.profile,
        selectedCareer,
        workspace.skillGap
      );
      updateWorkspace((prev) => ({
        ...prev,
        projects: generated,
        activeProjectId: generated[0]?.id ?? null,
        completedMilestoneIds: [],
      }));
    } catch (err) {
      setProjectsError(err instanceof Error ? err.message : 'Unable to generate projects.');
    } finally {
      setLoadingProjects(false);
    }
  }, [workspace.profile, selectedCareer, workspace.skillGap, updateWorkspace]);

  const handleProceedToProjects = async () => {
    setActiveModule('projects');
    if (workspace.projects.length === 0 && workspace.profile && selectedCareer) {
      await handleGenerateProjects();
    }
  };

  const handleSelectActiveProject = (projectId: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      activeProjectId: projectId,
    }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    updateWorkspace((prev) => {
      const exists = prev.completedMilestoneIds.includes(milestoneId);
      return {
        ...prev,
        completedMilestoneIds: exists
          ? prev.completedMilestoneIds.filter((id) => id !== milestoneId)
          : [...prev.completedMilestoneIds, milestoneId],
      };
    });
  };

  const handleUpdateOpportunityStatus = (
    opportunityId: string,
    status: ApplicationStatus
  ) => {
    updateWorkspace((prev) => ({
      ...prev,
      opportunityStatuses: {
        ...prev.opportunityStatuses,
        [opportunityId]: status,
      },
    }));
  };

  const handleGenerateIdentityKit = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    setLoadingIdentity(true);
    setIdentityError(null);
    try {
      const kit = await generateIdentityKit({
        profile: workspace.profile,
        career: selectedCareer,
        projects: workspace.projects,
        completedMilestoneIds: workspace.completedMilestoneIds,
      });
      updateWorkspace((prev) => ({
        ...prev,
        identityKit: kit,
      }));
    } catch (err) {
      setIdentityError(
        err instanceof Error ? err.message : 'Unable to generate identity kit.'
      );
    } finally {
      setLoadingIdentity(false);
    }
  }, [
    workspace.profile,
    selectedCareer,
    workspace.projects,
    workspace.completedMilestoneIds,
    updateWorkspace,
  ]);

  const handleEvaluateMockAnswer = async (params: {
    questionId: string;
    question: string;
    answer: string;
  }) => {
    if (!workspace.profile || !selectedCareer) {
      throw new Error('Student profile and selected career are required.');
    }
    return evaluateMockInterview({
      profile: workspace.profile,
      career: selectedCareer,
      ...params,
    });
  };

  const handleSendAgentMessage = async (messageText: string) => {
    const userMsg = {
      id: `msg_${Date.now()}_u`,
      role: 'user' as const,
      content: messageText,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...workspace.chatHistory, userMsg];
    updateWorkspace((prev) => ({
      ...prev,
      chatHistory: nextHistory,
    }));

    setLoadingAgent(true);
    setAgentError(null);
    try {
      const acquiredNames =
        workspace.skillGap?.missingSkills
          .filter((m) => workspace.acquiredSkillIds.includes(m.id))
          .map((m) => m.name) ?? [];
      const totalMilestonesCount = workspace.projects.reduce(
        (sum, p) => sum + p.milestones.length,
        0
      );

      const reply = await sendAgentChatMessage({
        message: messageText,
        history: workspace.chatHistory,
        profile: workspace.profile,
        selectedCareer,
        skillGap: workspace.skillGap,
        completedDays: workspace.completedDayNumbers,
        completedMilestonesCount: workspace.completedMilestoneIds.length,
        totalMilestonesCount,
        acquiredSkills: acquiredNames,
        opportunityStatuses: workspace.opportunityStatuses,
      });

      const assistantMsg = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant' as const,
        content: reply,
        timestamp: new Date().toISOString(),
      };

      updateWorkspace((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, assistantMsg],
      }));
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'Unable to reach AI Career Agent.');
    } finally {
      setLoadingAgent(false);
    }
  };

  const handleClearChat = () => {
    updateWorkspace((prev) => ({
      ...prev,
      chatHistory: [],
    }));
  };

  const handleAskAgentAboutOpportunity = (opp: OpportunityItem) => {
    setPendingAgentDraft(
      `Evaluate my eligibility and best preparation strategy for "${opp.title}" (${opp.category} by ${opp.organizer}). What from my current Student DNA and projects should I highlight?`
    );
    setActiveModule('agent');
  };

  const handleRefreshInsight = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    setLoadingInsight(true);
    setInsightError(null);
    try {
      const acquiredNames =
        workspace.skillGap?.missingSkills
          .filter((m) => workspace.acquiredSkillIds.includes(m.id))
          .map((m) => m.name) ?? [];
      const trackedOpportunitiesCount = Object.values(workspace.opportunityStatuses).filter(
        (s) => s !== 'None'
      ).length;
      const insight = await generateAdaptiveInsight({
        profile: workspace.profile,
        selectedCareer,
        skillGap: workspace.skillGap,
        completedDays: workspace.completedDayNumbers,
        acquiredSkills: acquiredNames,
        completedMilestones: workspace.completedMilestoneIds,
        trackedOpportunitiesCount,
      });
      updateWorkspace((prev) => ({
        ...prev,
        adaptiveInsight: insight,
      }));
    } catch (err) {
      setInsightError(err instanceof Error ? err.message : 'Unable to refresh adaptive insight.');
    } finally {
      setLoadingInsight(false);
    }
  }, [
    workspace.profile,
    selectedCareer,
    workspace.skillGap,
    workspace.acquiredSkillIds,
    workspace.completedDayNumbers,
    workspace.completedMilestoneIds,
    workspace.opportunityStatuses,
    updateWorkspace,
  ]);

  const handleResetWorkspace = async () => {
    await resetWorkspaceOnServer(sessionId);
    setWorkspace(createEmptyWorkspace(sessionId));
    setPrefillPreset(null);
    setHasEnteredWorkspace(false);
    setActiveModule('dna');
  };

  if (!hasEnteredWorkspace) {
    return (
      <WelcomeView
        onStartOnboarding={() => {
          setPrefillPreset(null);
          setActiveModule('dna');
          setHasEnteredWorkspace(true);
        }}
        onStartWithDemoProfile={(preset) => {
          setPrefillPreset(preset);
          setActiveModule('dna');
          setHasEnteredWorkspace(true);
        }}
      />
    );
  }

  const activeNavMeta = NAV_MODULES.find((m) => m.id === activeModule) ?? NAV_MODULES[0];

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

  const navigateTo = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#060A16] ambient-mesh text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#070C1A]/95 backdrop-blur-xl z-30">
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setHasEnteredWorkspace(false)}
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
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/25 via-blue-600/20 to-cyan-500/20 text-white border border-cyan-400/40'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                {done ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <span className="font-mono text-[11px] text-slate-600 tabular-nums shrink-0">
                    {item.index}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Student DNA Footer */}
        <div className="p-4 border-t border-slate-800/80 space-y-3">
          {workspace.profile ? (
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white truncate">{workspace.profile.name}</p>
              <p className="text-xs text-slate-400 truncate">
                {workspace.profile.currentYear} · {workspace.profile.collegeAndBranch}
              </p>
              {selectedCareer && (
                <p className="text-xs text-cyan-300 truncate">{selectedCareer.title}</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Student DNA not saved yet</p>
          )}

          <button
            type="button"
            onClick={handleResetWorkspace}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 text-xs font-medium text-slate-400 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Session
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#070C1A] border-r border-slate-800 flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-white">CareerX</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_MODULES.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-violet-600/25 text-white border border-cyan-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 text-xs font-medium text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Session
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#060A16]/85 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-sm truncate">
                <span className="text-slate-400 hidden sm:inline">CareerX</span>
                <span className="text-slate-600 hidden sm:inline">/</span>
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
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-700/80 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-cyan-400" />
                  AI Career Agent
                </button>
              )}
              {activeModule !== 'progress' && (
                <button
                  type="button"
                  onClick={() => navigateTo('progress')}
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-xs font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Progress Dashboard
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {activeModule === 'dna' && (
            <StudentDnaModule
              profile={workspace.profile}
              prefillPreset={prefillPreset}
              onSaveProfile={handleSaveProfile}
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
              onSelectCareer={handleSelectCareer}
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
              onRunSkillGap={() => handleRunSkillGap()}
              onToggleAcquiredSkill={handleToggleAcquiredSkill}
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
              onSelectActiveProject={handleSelectActiveProject}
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
              isLoadingKit={loadingIdentity}
              kitError={identityError}
              onGenerateIdentityKit={handleGenerateIdentityKit}
              onEvaluateAnswer={handleEvaluateMockAnswer}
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
              profile={workspace.profile}
              selectedCareer={selectedCareer}
              skillGap={workspace.skillGap}
              acquiredSkillIds={workspace.acquiredSkillIds}
              roadmap={workspace.roadmap}
              completedDayNumbers={workspace.completedDayNumbers}
              projects={workspace.projects}
              completedMilestoneIds={workspace.completedMilestoneIds}
              opportunityStatuses={workspace.opportunityStatuses}
              adaptiveInsight={workspace.adaptiveInsight}
              isLoadingInsight={loadingInsight}
              insightError={insightError}
              onRefreshInsight={handleRefreshInsight}
              onNavigateModule={(mod) => navigateTo(mod)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
