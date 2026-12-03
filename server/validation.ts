import type {
  CareerRecommendation,
  CareerWorkspaceState,
  StudentProfile,
} from '../src/types/career.ts';

export const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
const RESERVED_SESSION_IDS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'toString',
  'valueOf',
  'hasOwnProperty',
]);

export function isValidSessionId(sessionId: unknown): sessionId is string {
  return (
    typeof sessionId === 'string' &&
    SESSION_ID_REGEX.test(sessionId) &&
    !RESERVED_SESSION_IDS.has(sessionId)
  );
}

export function sanitizeHttpUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function cleanStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxItemLen);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= maxItems) break;
  }
  return result;
}

export function validateStudentProfile(
  input: unknown
): { ok: true; value: StudentProfile } | { ok: false; error: string } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'Student profile must be a valid object.' };
  }
  const raw = input as Record<string, unknown>;
  const name = cleanString(raw.name, 100);
  const educationLevel = cleanString(raw.educationLevel, 100);
  const collegeAndBranch = cleanString(raw.collegeAndBranch, 160);
  const currentYear = cleanString(raw.currentYear, 60);
  const careerGoals = cleanString(raw.careerGoals, 1500);
  const preferredCareer = cleanString(raw.preferredCareer, 140);
  const technicalSkills = cleanStringArray(raw.technicalSkills, 25, 60);
  const interests = cleanStringArray(raw.interests, 25, 60);

  if (!name || name.length < 2) {
    return { ok: false, error: 'Student name must be at least 2 characters.' };
  }
  if (!educationLevel) {
    return { ok: false, error: 'Education level is required.' };
  }
  if (!collegeAndBranch) {
    return { ok: false, error: 'School or college details are required.' };
  }
  if (!currentYear) {
    return { ok: false, error: 'Academic stage/year is required.' };
  }
  if (!careerGoals || careerGoals.length < 8) {
    return { ok: false, error: 'Career goals must be at least 8 characters.' };
  }

  const parsedHours = Number(raw.dailyHours);
  const dailyHours = Number.isFinite(parsedHours)
    ? Math.min(12, Math.max(0.5, parsedHours))
    : 2;

  return {
    ok: true,
    value: {
      id: cleanString(raw.id, 64) || 'profile',
      name,
      educationLevel,
      collegeAndBranch,
      currentYear,
      technicalSkills,
      interests,
      preferredCareer,
      careerGoals,
      dailyHours,
      updatedAt: cleanString(raw.updatedAt, 64) || new Date().toISOString(),
    },
  };
}

export function validateCareerRecommendation(
  input: unknown
): { ok: true; value: CareerRecommendation } | { ok: false; error: string } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'Target career selection is required.' };
  }
  const raw = input as Record<string, unknown>;
  const title = cleanString(raw.title, 160);
  const domain = cleanString(raw.domain, 100);
  if (!title) {
    return { ok: false, error: 'Selected career title is required.' };
  }

  const fitNum = Number(raw.fitAlignment);
  const fitAlignment = Number.isFinite(fitNum)
    ? Math.min(100, Math.max(0, Math.round(fitNum)))
    : 85;

  return {
    ok: true,
    value: {
      id: cleanString(raw.id, 64) || 'career',
      title,
      domain: domain || 'Technology & Strategy',
      fitAlignment,
      summary: cleanString(raw.summary, 1000),
      whyItMatches: cleanString(raw.whyItMatches, 1200),
      keyRoles: cleanStringArray(raw.keyRoles, 10, 80),
      growthOutlook: cleanString(raw.growthOutlook, 400),
      coreFocusAreas: cleanStringArray(raw.coreFocusAreas, 12, 80),
    },
  };
}

export function validateWorkspacePayload(
  sessionId: string,
  body: unknown
): { ok: true; value: CareerWorkspaceState } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid workspace payload.' };
  }

  const raw = body as Record<string, unknown>;

  let profile: StudentProfile | null = null;
  if (raw.profile !== null && raw.profile !== undefined) {
    const validatedProfile = validateStudentProfile(raw.profile);
    if (!validatedProfile.ok) {
      return { ok: false, error: validatedProfile.error };
    }
    profile = validatedProfile.value;
  }

  const workspace: CareerWorkspaceState = {
    sessionId,
    profile,
    recommendations: Array.isArray(raw.recommendations) ? raw.recommendations.slice(0, 6) : [],
    selectedCareerId: typeof raw.selectedCareerId === 'string' ? raw.selectedCareerId.slice(0, 80) : null,
    skillGap: raw.skillGap && typeof raw.skillGap === 'object' ? (raw.skillGap as CareerWorkspaceState['skillGap']) : null,
    acquiredSkillIds: Array.isArray(raw.acquiredSkillIds)
      ? raw.acquiredSkillIds.filter((x): x is string => typeof x === 'string').slice(0, 100)
      : [],
    roadmap: raw.roadmap && typeof raw.roadmap === 'object' ? (raw.roadmap as CareerWorkspaceState['roadmap']) : null,
    completedDayNumbers: Array.isArray(raw.completedDayNumbers)
      ? raw.completedDayNumbers
          .filter((x): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= 30)
          .slice(0, 30)
      : [],
    projects: Array.isArray(raw.projects) ? raw.projects.slice(0, 6) : [],
    activeProjectId: typeof raw.activeProjectId === 'string' ? raw.activeProjectId.slice(0, 80) : null,
    completedMilestoneIds: Array.isArray(raw.completedMilestoneIds)
      ? raw.completedMilestoneIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
      : [],
    identityKit: raw.identityKit && typeof raw.identityKit === 'object' ? (raw.identityKit as CareerWorkspaceState['identityKit']) : null,
    interviewEvaluations:
      raw.interviewEvaluations && typeof raw.interviewEvaluations === 'object' && !Array.isArray(raw.interviewEvaluations)
        ? (raw.interviewEvaluations as CareerWorkspaceState['interviewEvaluations'])
        : {},
    opportunityStatuses:
      raw.opportunityStatuses && typeof raw.opportunityStatuses === 'object' && !Array.isArray(raw.opportunityStatuses)
        ? (raw.opportunityStatuses as CareerWorkspaceState['opportunityStatuses'])
        : {},
    chatHistory: Array.isArray(raw.chatHistory) ? raw.chatHistory.slice(-100) : [],
    adaptiveInsight:
      raw.adaptiveInsight && typeof raw.adaptiveInsight === 'object'
        ? (raw.adaptiveInsight as CareerWorkspaceState['adaptiveInsight'])
        : null,
  };

  return { ok: true, value: workspace };
}
