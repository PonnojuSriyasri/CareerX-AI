import type {
  AdaptiveInsight,
  AgentMessage,
  ApplicationStatus,
  CareerRecommendation,
  CareerRoadmap,
  CareerWorkspaceState,
  IdentityKit,
  InterviewEvaluation,
  ProjectRecommendation,
  SkillGapAnalysis,
  StudentProfile,
} from '../types/career';

const STORAGE_KEY_PREFIX = 'careerx_workspace_';
const SESSION_KEY = 'careerx_active_session_id';

export function getOrCreateSessionId(): string {
  const existing = localStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const created = `stu_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
  localStorage.setItem(SESSION_KEY, created);
  return created;
}

export function createEmptyWorkspace(sessionId: string): CareerWorkspaceState {
  return {
    sessionId,
    profile: null,
    recommendations: [],
    selectedCareerId: null,
    skillGap: null,
    acquiredSkillIds: [],
    roadmap: null,
    completedDayNumbers: [],
    projects: [],
    activeProjectId: null,
    completedMilestoneIds: [],
    identityKit: null,
    opportunityStatuses: {},
    chatHistory: [],
    adaptiveInsight: null,
  };
}

export function saveWorkspaceLocally(state: CareerWorkspaceState): void {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${state.sessionId}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadWorkspaceLocally(sessionId: string): CareerWorkspaceState | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${sessionId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CareerWorkspaceState>;
    return {
      ...createEmptyWorkspace(sessionId),
      ...parsed,
      opportunityStatuses: parsed.opportunityStatuses ?? {},
      identityKit: parsed.identityKit ?? null,
    };
  } catch {
    return null;
  }
}

export async function fetchWorkspaceFromServer(
  sessionId: string
): Promise<CareerWorkspaceState | null> {
  const res = await fetch(`/api/workspace/${encodeURIComponent(sessionId)}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { workspace: Partial<CareerWorkspaceState> | null };
  if (!data.workspace) return null;
  return {
    ...createEmptyWorkspace(sessionId),
    ...data.workspace,
    opportunityStatuses: data.workspace.opportunityStatuses ?? {},
    identityKit: data.workspace.identityKit ?? null,
  };
}

export async function persistWorkspaceToServer(state: CareerWorkspaceState): Promise<void> {
  saveWorkspaceLocally(state);
  try {
    await fetch(`/api/workspace/${encodeURIComponent(state.sessionId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
  } catch {
    // Local storage remains intact if offline
  }
}

export async function resetWorkspaceOnServer(sessionId: string): Promise<void> {
  localStorage.removeItem(`${STORAGE_KEY_PREFIX}${sessionId}`);
  try {
    await fetch(`/api/workspace/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
  } catch {
    // Ignore network error
  }
}

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function generateCareerRecommendations(
  profile: StudentProfile
): Promise<CareerRecommendation[]> {
  const data = await postJson<{ recommendations: CareerRecommendation[] }>(
    '/api/ai/recommend-careers',
    { profile }
  );
  return data.recommendations;
}

export async function generateSkillGapAnalysis(
  profile: StudentProfile,
  career: CareerRecommendation
): Promise<SkillGapAnalysis> {
  const data = await postJson<{ skillGap: SkillGapAnalysis }>('/api/ai/skill-gap', {
    profile,
    career,
  });
  return data.skillGap;
}

export async function generateCareerRoadmap(
  profile: StudentProfile,
  career: CareerRecommendation,
  skillGap: SkillGapAnalysis | null,
  acquiredSkillNames: string[]
): Promise<CareerRoadmap> {
  const data = await postJson<{ roadmap: CareerRoadmap }>('/api/ai/roadmap', {
    profile,
    career,
    skillGap,
    acquiredSkillNames,
  });
  return data.roadmap;
}

export async function generateProjectRecommendations(
  profile: StudentProfile,
  career: CareerRecommendation,
  skillGap: SkillGapAnalysis | null
): Promise<ProjectRecommendation[]> {
  const data = await postJson<{ projects: ProjectRecommendation[] }>('/api/ai/projects', {
    profile,
    career,
    skillGap,
  });
  return data.projects;
}

export async function generateIdentityKit(params: {
  profile: StudentProfile;
  career: CareerRecommendation;
  projects: ProjectRecommendation[];
  completedMilestoneIds: string[];
}): Promise<IdentityKit> {
  const data = await postJson<{ identityKit: IdentityKit }>('/api/ai/identity-kit', params);
  return data.identityKit;
}

export async function evaluateMockInterview(params: {
  profile: StudentProfile;
  career: CareerRecommendation;
  questionId: string;
  question: string;
  answer: string;
}): Promise<InterviewEvaluation> {
  const data = await postJson<{ evaluation: InterviewEvaluation }>(
    '/api/ai/evaluate-interview',
    params
  );
  return data.evaluation;
}

export async function sendAgentChatMessage(params: {
  message: string;
  history: AgentMessage[];
  profile: StudentProfile | null;
  selectedCareer: CareerRecommendation | null;
  skillGap: SkillGapAnalysis | null;
  completedDays: number[];
  completedMilestonesCount: number;
  totalMilestonesCount: number;
  acquiredSkills: string[];
  opportunityStatuses: Record<string, ApplicationStatus>;
}): Promise<string> {
  const data = await postJson<{ reply: string }>('/api/ai/chat', params);
  return data.reply;
}

export async function generateAdaptiveInsight(params: {
  profile: StudentProfile;
  selectedCareer: CareerRecommendation;
  skillGap: SkillGapAnalysis | null;
  completedDays: number[];
  acquiredSkills: string[];
  completedMilestones: string[];
  trackedOpportunitiesCount: number;
}): Promise<AdaptiveInsight> {
  const data = await postJson<{ insight: AdaptiveInsight }>('/api/ai/adapt-insight', params);
  return data.insight;
}
