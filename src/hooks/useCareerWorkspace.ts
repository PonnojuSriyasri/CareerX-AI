import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  saveWorkspaceLocally,
  sendAgentChatMessage,
} from '../lib/api';
import {
  computeWorkspaceMetrics,
  type WorkspaceMetrics,
} from '../lib/careerAnalytics';
import type {
  AgentMessage,
  ApplicationStatus,
  CareerRecommendation,
  CareerWorkspaceState,
  InterviewEvaluation,
  ModuleId,
  StudentProfile,
} from '../types/career';

export function useCareerWorkspace() {
  const [sessionId] = useState<string>(() => getOrCreateSessionId());

  const [workspace, setWorkspace] = useState<CareerWorkspaceState>(() => {
    const local = loadWorkspaceLocally(sessionId);
    return local ?? createEmptyWorkspace(sessionId);
  });

  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    const local = loadWorkspaceLocally(sessionId);
    return !local?.profile;
  });

  const [activeModule, setActiveModule] = useState<ModuleId>(() => {
    const local = loadWorkspaceLocally(sessionId);
    return local?.profile ? 'careers' : 'dna';
  });

  const [statusAnnouncement, setStatusAnnouncement] = useState<string>('');

  // Module loading & error states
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

  // Track active request generation & abort controllers to prevent race conditions
  const epochRef = useRef(0);
  const controllersRef = useRef<Record<string, AbortController>>({});
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = useRef(false);

  const abortTask = useCallback((key: string) => {
    controllersRef.current[key]?.abort();
    delete controllersRef.current[key];
  }, []);

  const abortAllTasks = useCallback(() => {
    epochRef.current += 1;
    for (const key of Object.keys(controllersRef.current)) {
      controllersRef.current[key]?.abort();
      delete controllersRef.current[key];
    }
    setLoadingCareers(false);
    setLoadingSkillGap(false);
    setLoadingRoadmap(false);
    setLoadingProjects(false);
    setLoadingIdentity(false);
    setLoadingAgent(false);
    setLoadingInsight(false);
  }, []);

  const createTaskController = useCallback(
    (key: string) => {
      abortTask(key);
      const controller = new AbortController();
      controllersRef.current[key] = controller;
      return { controller, epoch: epochRef.current };
    },
    [abortTask]
  );

  // Hydrate from server once on mount
  useEffect(() => {
    const controller = new AbortController();
    fetchWorkspaceFromServer(sessionId, controller.signal)
      .then((serverState) => {
        if (controller.signal.aborted || !serverState) return;
        setWorkspace((prev) => {
          if (!prev.profile && serverState.profile) {
            setShowWelcome(false);
            setActiveModule('careers');
            return serverState;
          }
          return prev;
        });
      })
      .catch(() => {
        // Offline / server unavailable; local cache remains active
      })
      .finally(() => {
        hasHydratedRef.current = true;
      });
    return () => controller.abort();
  }, [sessionId]);

  // Save immediately to localStorage and debounce server PUT sync
  useEffect(() => {
    saveWorkspaceLocally(workspace);
    if (syncTimerRef.current) {
      clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = setTimeout(() => {
      void persistWorkspaceToServer(workspace);
    }, 450);

    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }
    };
  }, [workspace]);

  // Cleanup controllers on unmount
  useEffect(() => {
    return () => {
      abortAllTasks();
    };
  }, [abortAllTasks]);

  const selectedCareer: CareerRecommendation | null = useMemo(
    () =>
      workspace.recommendations.find((c) => c.id === workspace.selectedCareerId) ??
      workspace.recommendations[0] ??
      null,
    [workspace.recommendations, workspace.selectedCareerId]
  );

  const metrics: WorkspaceMetrics = useMemo(
    () => computeWorkspaceMetrics(workspace, selectedCareer),
    [workspace, selectedCareer]
  );

  const navigateModule = useCallback((module: ModuleId) => {
    setActiveModule(module);
  }, []);

  const announce = useCallback((msg: string) => {
    setStatusAnnouncement(msg);
  }, []);

  // Handlers
  const handleRunCareerRecommendations = useCallback(
    async (targetProfile: StudentProfile) => {
      const { controller, epoch } = createTaskController('careers');
      setLoadingCareers(true);
      setCareersError(null);
      try {
        const recs = await generateCareerRecommendations(targetProfile, controller.signal);
        if (controller.signal.aborted || epoch !== epochRef.current) return;
        setWorkspace((prev) => ({
          ...prev,
          recommendations: recs,
          selectedCareerId: recs[0]?.id ?? null,
        }));
        announce(`Generated ${recs.length} career recommendations for ${targetProfile.name}.`);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setCareersError(
          err instanceof Error ? err.message : 'Unable to generate career recommendations.'
        );
      } finally {
        if (epoch === epochRef.current) {
          setLoadingCareers(false);
        }
      }
    },
    [announce, createTaskController]
  );

  const handleSaveProfile = useCallback(
    async (profile: StudentProfile, autoRecommend: boolean) => {
      abortAllTasks();
      setShowWelcome(false);
      setCareersError(null);
      setSkillGapError(null);
      setRoadmapError(null);
      setProjectsError(null);
      setIdentityError(null);
      setInsightError(null);

      setWorkspace((prev) => ({
        ...prev,
        profile,
        recommendations: autoRecommend ? [] : prev.recommendations,
        selectedCareerId: autoRecommend ? null : prev.selectedCareerId,
        skillGap: autoRecommend ? null : prev.skillGap,
        acquiredSkillIds: autoRecommend ? [] : prev.acquiredSkillIds,
        roadmap: autoRecommend ? null : prev.roadmap,
        completedDayNumbers: autoRecommend ? [] : prev.completedDayNumbers,
        projects: autoRecommend ? [] : prev.projects,
        activeProjectId: autoRecommend ? null : prev.activeProjectId,
        completedMilestoneIds: autoRecommend ? [] : prev.completedMilestoneIds,
        identityKit: autoRecommend ? null : prev.identityKit,
        interviewEvaluations: autoRecommend ? {} : prev.interviewEvaluations,
        adaptiveInsight: autoRecommend ? null : prev.adaptiveInsight,
      }));

      if (autoRecommend) {
        setActiveModule('careers');
        await handleRunCareerRecommendations(profile);
      } else {
        announce('Student DNA profile saved.');
      }
    },
    [abortAllTasks, announce, handleRunCareerRecommendations]
  );

  const handleSelectCareer = useCallback(
    (careerId: string) => {
      abortTask('skillGap');
      abortTask('roadmap');
      abortTask('projects');
      abortTask('identity');
      abortTask('insight');
      setSkillGapError(null);
      setRoadmapError(null);
      setProjectsError(null);
      setIdentityError(null);
      setInsightError(null);

      setWorkspace((prev) => {
        if (prev.selectedCareerId === careerId) return prev;
        return {
          ...prev,
          selectedCareerId: careerId,
          skillGap: null,
          acquiredSkillIds: [],
          roadmap: null,
          completedDayNumbers: [],
          projects: [],
          activeProjectId: null,
          completedMilestoneIds: [],
          identityKit: null,
          interviewEvaluations: {},
          adaptiveInsight: null,
        };
      });
      announce('Selected target career path updated.');
    },
    [abortTask, announce]
  );

  const handleAnalyzeSkillGap = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    const { controller, epoch } = createTaskController('skillGap');
    setLoadingSkillGap(true);
    setSkillGapError(null);
    try {
      const skillGap = await generateSkillGapAnalysis(
        workspace.profile,
        selectedCareer,
        controller.signal
      );
      if (controller.signal.aborted || epoch !== epochRef.current) return;
      setWorkspace((prev) => ({
        ...prev,
        skillGap,
        acquiredSkillIds: [],
      }));
      announce(`Skill gap analysis ready for ${selectedCareer.title}.`);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setSkillGapError(err instanceof Error ? err.message : 'Unable to analyze skill gaps.');
    } finally {
      if (epoch === epochRef.current) {
        setLoadingSkillGap(false);
      }
    }
  }, [announce, createTaskController, selectedCareer, workspace.profile]);

  const handleToggleSkillAcquired = useCallback((skillId: string) => {
    setWorkspace((prev) => {
      const exists = prev.acquiredSkillIds.includes(skillId);
      const nextIds = exists
        ? prev.acquiredSkillIds.filter((id) => id !== skillId)
        : [...prev.acquiredSkillIds, skillId];
      return { ...prev, acquiredSkillIds: nextIds };
    });
  }, []);

  const handleGenerateRoadmap = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    const { controller, epoch } = createTaskController('roadmap');
    setLoadingRoadmap(true);
    setRoadmapError(null);
    try {
      const acquiredNames =
        workspace.skillGap?.missingSkills
          .filter((s) => workspace.acquiredSkillIds.includes(s.id))
          .map((s) => s.name) ?? [];
      const roadmap = await generateCareerRoadmap(
        workspace.profile,
        selectedCareer,
        workspace.skillGap,
        acquiredNames,
        controller.signal
      );
      if (controller.signal.aborted || epoch !== epochRef.current) return;
      setWorkspace((prev) => ({
        ...prev,
        roadmap,
        completedDayNumbers: [],
      }));
      announce(`30-day roadmap generated for ${selectedCareer.title}.`);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setRoadmapError(err instanceof Error ? err.message : 'Unable to build 30-day roadmap.');
    } finally {
      if (epoch === epochRef.current) {
        setLoadingRoadmap(false);
      }
    }
  }, [
    announce,
    createTaskController,
    selectedCareer,
    workspace.acquiredSkillIds,
    workspace.profile,
    workspace.skillGap,
  ]);

  const handleToggleDayCompleted = useCallback((dayNumber: number) => {
    setWorkspace((prev) => {
      const exists = prev.completedDayNumbers.includes(dayNumber);
      const next = exists
        ? prev.completedDayNumbers.filter((d) => d !== dayNumber)
        : [...prev.completedDayNumbers, dayNumber].sort((a, b) => a - b);
      return { ...prev, completedDayNumbers: next };
    });
  }, []);

  const handleGenerateProjects = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    const { controller, epoch } = createTaskController('projects');
    setLoadingProjects(true);
    setProjectsError(null);
    try {
      const projects = await generateProjectRecommendations(
        workspace.profile,
        selectedCareer,
        workspace.skillGap,
        controller.signal
      );
      if (controller.signal.aborted || epoch !== epochRef.current) return;
      setWorkspace((prev) => ({
        ...prev,
        projects,
        activeProjectId: projects[0]?.id ?? null,
      }));
      announce(`Generated ${projects.length} portfolio project blueprints.`);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setProjectsError(
        err instanceof Error ? err.message : 'Unable to design portfolio projects.'
      );
    } finally {
      if (epoch === epochRef.current) {
        setLoadingProjects(false);
      }
    }
  }, [announce, createTaskController, selectedCareer, workspace.profile, workspace.skillGap]);

  const handleSelectProject = useCallback((projectId: string) => {
    setWorkspace((prev) => ({ ...prev, activeProjectId: projectId }));
  }, []);

  const handleToggleMilestone = useCallback((milestoneId: string) => {
    setWorkspace((prev) => {
      const exists = prev.completedMilestoneIds.includes(milestoneId);
      const next = exists
        ? prev.completedMilestoneIds.filter((id) => id !== milestoneId)
        : [...prev.completedMilestoneIds, milestoneId];
      return { ...prev, completedMilestoneIds: next };
    });
  }, []);

  const handleUpdateOpportunityStatus = useCallback(
    (opportunityId: string, status: ApplicationStatus) => {
      setWorkspace((prev) => ({
        ...prev,
        opportunityStatuses: {
          ...prev.opportunityStatuses,
          [opportunityId]: status,
        },
      }));
    },
    []
  );

  const handleGenerateIdentityKit = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    const { controller, epoch } = createTaskController('identity');
    setLoadingIdentity(true);
    setIdentityError(null);
    try {
      const identityKit = await generateIdentityKit(
        {
          profile: workspace.profile,
          career: selectedCareer,
          projects: workspace.projects,
          completedMilestoneIds: workspace.completedMilestoneIds,
        },
        controller.signal
      );
      if (controller.signal.aborted || epoch !== epochRef.current) return;
      setWorkspace((prev) => ({
        ...prev,
        identityKit,
        interviewEvaluations: {},
      }));
      announce('Professional Identity Kit and mock interview questions generated.');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setIdentityError(
        err instanceof Error ? err.message : 'Unable to generate professional identity kit.'
      );
    } finally {
      if (epoch === epochRef.current) {
        setLoadingIdentity(false);
      }
    }
  }, [
    announce,
    createTaskController,
    selectedCareer,
    workspace.completedMilestoneIds,
    workspace.profile,
    workspace.projects,
  ]);

  const handleEvaluateInterview = useCallback(
    async (questionId: string, question: string, answer: string): Promise<InterviewEvaluation> => {
      if (!workspace.profile || !selectedCareer) {
        throw new Error('Student profile and target career are required.');
      }
      const evaluation = await evaluateMockInterview({
        profile: workspace.profile,
        career: selectedCareer,
        questionId,
        question,
        answer,
      });
      setWorkspace((prev) => ({
        ...prev,
        interviewEvaluations: {
          ...prev.interviewEvaluations,
          [questionId]: evaluation,
        },
      }));
      announce('Mock interview answer evaluated and saved.');
      return evaluation;
    },
    [announce, selectedCareer, workspace.profile]
  );

  const handleSendAgentMessage = useCallback(
    async (text: string) => {
      const userMessage: AgentMessage = {
        id: `msg_${Date.now()}_u`,
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      };
      const updatedHistory = [...workspace.chatHistory, userMessage];
      setWorkspace((prev) => ({ ...prev, chatHistory: updatedHistory }));

      const { controller, epoch } = createTaskController('agent');
      setLoadingAgent(true);
      setAgentError(null);
      try {
        const acquiredNames =
          workspace.skillGap?.missingSkills
            .filter((s) => workspace.acquiredSkillIds.includes(s.id))
            .map((s) => s.name) ?? [];
        const totalMilestonesCount = workspace.projects.reduce(
          (sum, p) => sum + p.milestones.length,
          0
        );
        const completedMilestonesCount = workspace.projects.reduce(
          (sum, p) =>
            sum + p.milestones.filter((m) => workspace.completedMilestoneIds.includes(m.id)).length,
          0
        );

        const reply = await sendAgentChatMessage(
          {
            message: text,
            history: updatedHistory,
            profile: workspace.profile,
            selectedCareer,
            skillGap: workspace.skillGap,
            completedDays: workspace.completedDayNumbers,
            completedMilestonesCount,
            totalMilestonesCount,
            acquiredSkills: acquiredNames,
            opportunityStatuses: workspace.opportunityStatuses,
            completedInterviewCount: Object.keys(workspace.interviewEvaluations ?? {}).length,
          },
          controller.signal
        );
        if (controller.signal.aborted || epoch !== epochRef.current) return;
        const assistantMessage: AgentMessage = {
          id: `msg_${Date.now()}_a`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
        };
        setWorkspace((prev) => ({
          ...prev,
          chatHistory: [...prev.chatHistory, assistantMessage],
        }));
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setAgentError(
          err instanceof Error ? err.message : 'Unable to reach AI Career Agent.'
        );
      } finally {
        if (epoch === epochRef.current) {
          setLoadingAgent(false);
        }
      }
    },
    [
      createTaskController,
      selectedCareer,
      workspace.acquiredSkillIds,
      workspace.chatHistory,
      workspace.completedDayNumbers,
      workspace.completedMilestoneIds,
      workspace.interviewEvaluations,
      workspace.opportunityStatuses,
      workspace.profile,
      workspace.projects,
      workspace.skillGap,
    ]
  );

  const handleClearChat = useCallback(() => {
    abortTask('agent');
    setAgentError(null);
    setWorkspace((prev) => ({ ...prev, chatHistory: [] }));
  }, [abortTask]);

  const handleRefreshAdaptiveInsight = useCallback(async () => {
    if (!workspace.profile || !selectedCareer) return;
    const { controller, epoch } = createTaskController('insight');
    setLoadingInsight(true);
    setInsightError(null);
    try {
      const acquiredNames =
        workspace.skillGap?.missingSkills
          .filter((s) => workspace.acquiredSkillIds.includes(s.id))
          .map((s) => s.name) ?? [];
      const trackedOpportunitiesCount = Object.values(workspace.opportunityStatuses).filter(
        (s) => s !== 'None'
      ).length;

      const insight = await generateAdaptiveInsight(
        {
          profile: workspace.profile,
          selectedCareer,
          skillGap: workspace.skillGap,
          completedDays: workspace.completedDayNumbers,
          acquiredSkills: acquiredNames,
          completedMilestones: workspace.completedMilestoneIds,
          trackedOpportunitiesCount,
          completedInterviewCount: Object.keys(workspace.interviewEvaluations ?? {}).length,
        },
        controller.signal
      );
      if (controller.signal.aborted || epoch !== epochRef.current) return;
      setWorkspace((prev) => ({ ...prev, adaptiveInsight: insight }));
      announce('Adaptive next-best-action updated.');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setInsightError(
        err instanceof Error ? err.message : 'Unable to generate adaptive guidance.'
      );
    } finally {
      if (epoch === epochRef.current) {
        setLoadingInsight(false);
      }
    }
  }, [
    announce,
    createTaskController,
    selectedCareer,
    workspace.acquiredSkillIds,
    workspace.completedDayNumbers,
    workspace.completedMilestoneIds,
    workspace.interviewEvaluations,
    workspace.opportunityStatuses,
    workspace.profile,
    workspace.skillGap,
  ]);

  const handleResetWorkspace = useCallback(async () => {
    abortAllTasks();
    await resetWorkspaceOnServer(sessionId);
    setWorkspace(createEmptyWorkspace(sessionId));
    setCareersError(null);
    setSkillGapError(null);
    setRoadmapError(null);
    setProjectsError(null);
    setIdentityError(null);
    setAgentError(null);
    setInsightError(null);
    setActiveModule('dna');
    setShowWelcome(true);
    announce('Workspace reset.');
  }, [abortAllTasks, announce, sessionId]);

  return {
    sessionId,
    workspace,
    setWorkspace,
    selectedCareer,
    metrics,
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
  };
}
