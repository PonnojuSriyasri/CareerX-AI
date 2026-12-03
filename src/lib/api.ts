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
const SESSION_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;
const DEFAULT_AI_TIMEOUT_MS = 60_000;

export function getOrCreateSessionId(): string {
  const existing = localStorage.getItem(SESSION_KEY);
  if (existing && SESSION_ID_PATTERN.test(existing)) return existing;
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
    interviewEvaluations: {},
    opportunityStatuses: {},
    chatHistory: [],
    adaptiveInsight: null,
  };
}

export function normalizeWorkspaceState(
  sessionId: string,
  partial: Partial<CareerWorkspaceState> | null | undefined
): CareerWorkspaceState {
  const base = createEmptyWorkspace(sessionId);
  if (!partial) return base;
  return {
    ...base,
    ...partial,
    sessionId,
    recommendations: partial.recommendations ?? [],
    acquiredSkillIds: partial.acquiredSkillIds ?? [],
    completedDayNumbers: partial.completedDayNumbers ?? [],
    projects: partial.projects ?? [],
    completedMilestoneIds: partial.completedMilestoneIds ?? [],
    identityKit: partial.identityKit ?? null,
    interviewEvaluations: partial.interviewEvaluations ?? {},
    opportunityStatuses: partial.opportunityStatuses ?? {},
    chatHistory: partial.chatHistory ?? [],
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
    return normalizeWorkspaceState(sessionId, parsed);
  } catch {
    return null;
  }
}

export async function fetchWorkspaceFromServer(
  sessionId: string,
  signal?: AbortSignal
): Promise<CareerWorkspaceState | null> {
  const res = await fetch(`/api/workspace/${encodeURIComponent(sessionId)}`, { signal });
  if (!res.ok) return null;
  const data = (await res.json()) as { workspace: Partial<CareerWorkspaceState> | null };
  if (!data.workspace) return null;
  return normalizeWorkspaceState(sessionId, data.workspace);
}

export async function persistWorkspaceToServer(
  state: CareerWorkspaceState,
  signal?: AbortSignal
): Promise<boolean> {
  saveWorkspaceLocally(state);
  try {
    const res = await fetch(`/api/workspace/${encodeURIComponent(state.sessionId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
      signal,
    });
    return res.ok;
  } catch {
    // Local storage remains intact if offline or aborted
    return false;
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

function createLinkedSignal(externalSignal?: AbortSignal, timeoutMs = DEFAULT_AI_TIMEOUT_MS): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new DOMException('Request timed out. Please try again.', 'TimeoutError'));
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

async function postJson<T>(
  url: string,
  payload: unknown,
  externalSignal?: AbortSignal
): Promise<T> {
  const { signal, cleanup } = createLinkedSignal(externalSignal);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });
    let data: (T & { error?: string }) | null = null;
    try {
      data = (await res.json()) as T & { error?: string };
    } catch {
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      throw new Error('Server returned an unreadable JSON response.');
    }
    if (!res.ok) {
      throw new Error(data?.error || `Request failed with status ${res.status}`);
    }
    return data;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new Error('The AI request timed out. Please retry.');
    }
    throw err;
  } finally {
    cleanup();
  }
}

export async function generateCareerRecommendations(
  profile: StudentProfile,
  signal?: AbortSignal
): Promise<CareerRecommendation[]> {
  const data = await postJson<{ recommendations: CareerRecommendation[] }>(
    '/api/ai/recommend-careers',
    { profile },
    signal
  );
  return data.recommendations;
}

export async function generateSkillGapAnalysis(
  profile: StudentProfile,
  career: CareerRecommendation,
  signal?: AbortSignal
): Promise<SkillGapAnalysis> {
  const data = await postJson<{ skillGap: SkillGapAnalysis }>(
    '/api/ai/skill-gap',
    { profile, career },
    signal
  );
  return data.skillGap;
}

export async function generateCareerRoadmap(
  profile: StudentProfile,
  career: CareerRecommendation,
  skillGap: SkillGapAnalysis | null,
  acquiredSkillNames: string[],
  signal?: AbortSignal
): Promise<CareerRoadmap> {
  const data = await postJson<{ roadmap: CareerRoadmap }>(
    '/api/ai/roadmap',
    { profile, career, skillGap, acquiredSkillNames },
    signal
  );
  return data.roadmap;
}

export async function generateProjectRecommendations(
  profile: StudentProfile,
  career: CareerRecommendation,
  skillGap: SkillGapAnalysis | null,
  signal?: AbortSignal
): Promise<ProjectRecommendation[]> {
  const data = await postJson<{ projects: ProjectRecommendation[] }>(
    '/api/ai/projects',
    { profile, career, skillGap },
    signal
  );
  return data.projects;
}

export async function generateIdentityKit(
  params: {
    profile: StudentProfile;
    career: CareerRecommendation;
    projects: ProjectRecommendation[];
    completedMilestoneIds: string[];
  },
  signal?: AbortSignal
): Promise<IdentityKit> {
  const data = await postJson<{ identityKit: IdentityKit }>(
    '/api/ai/identity-kit',
    params,
    signal
  );
  return data.identityKit;
}

export async function evaluateMockInterview(
  params: {
    profile: StudentProfile;
    career: CareerRecommendation;
    questionId: string;
    question: string;
    answer: string;
  },
  signal?: AbortSignal
): Promise<InterviewEvaluation> {
  const data = await postJson<{ evaluation: InterviewEvaluation }>(
    '/api/ai/evaluate-interview',
    params,
    signal
  );
  return data.evaluation;
}

export async function sendAgentChatMessage(
  params: {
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
    completedInterviewCount: number;
  },
  signal?: AbortSignal
): Promise<string> {
  const data = await postJson<{ reply: string }>('/api/ai/chat', params, signal);
  return data.reply;
}

export async function generateAdaptiveInsight(
  params: {
    profile: StudentProfile;
    selectedCareer: CareerRecommendation;
    skillGap: SkillGapAnalysis | null;
    completedDays: number[];
    acquiredSkills: string[];
    completedMilestones: string[];
    trackedOpportunitiesCount: number;
    completedInterviewCount: number;
  },
  signal?: AbortSignal
): Promise<AdaptiveInsight> {
  const data = await postJson<{ insight: AdaptiveInsight }>(
    '/api/ai/adapt-insight',
    params,
    signal
  );
  return data.insight;
}
