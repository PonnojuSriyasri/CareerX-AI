import type {
  CareerRecommendation,
  CareerWorkspaceState,
  OpportunityItem,
  RoadmapDay,
  StudentProfile,
} from '../types/career';

export type PacingStatus = 'comfortable' | 'tight' | 'intensive';

export interface WeeklyVelocity {
  week: number;
  done: number;
  total: number;
  pct: number;
}

export interface WorkspaceMetrics {
  totalDays: number;
  roadmapCompleted: number;
  roadmapPct: number;
  totalSkills: number;
  acquiredCount: number;
  skillCoveragePct: number;
  remainingGapHours: number;
  monthlyHourBudget: number;
  pacingStatus: PacingStatus;
  totalMilestones: number;
  projectCompleted: number;
  projectPct: number;
  savedCount: number;
  appliedCount: number;
  interviewingCount: number;
  interviewPracticedCount: number;
  readinessIndex: number;
  weeklyBreakdown: WeeklyVelocity[];
  nextPendingDay: RoadmapDay | null;
}

export function isSafeExternalUrl(url: string | undefined | null): url is string {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isOpportunityEligibleForStage(
  item: OpportunityItem,
  profile: StudentProfile | null
): boolean {
  if (!profile) return true;
  if (item.targetYears.includes(profile.currentYear)) {
    return true;
  }
  // Fallback for Postgraduate/Graduate equivalence
  if (
    profile.currentYear === 'Graduate' &&
    (item.targetYears.includes('Graduate') || item.targetYears.includes('Final Year'))
  ) {
    return true;
  }
  return false;
}

export function computeWorkspaceMetrics(
  workspace: CareerWorkspaceState,
  selectedCareer: CareerRecommendation | null
): WorkspaceMetrics {
  const {
    profile,
    skillGap,
    acquiredSkillIds,
    roadmap,
    completedDayNumbers,
    projects,
    completedMilestoneIds,
    opportunityStatuses,
    interviewEvaluations,
  } = workspace;

  const totalDays = roadmap?.days.length ?? 30;
  const roadmapCompleted = completedDayNumbers.length;
  const roadmapPct = totalDays > 0 ? Math.min(100, Math.round((roadmapCompleted / totalDays) * 100)) : 0;

  const totalSkills = skillGap
    ? skillGap.existingSkills.length + skillGap.missingSkills.length
    : 0;
  const acquiredCount = skillGap
    ? skillGap.missingSkills.filter((m) => acquiredSkillIds.includes(m.id)).length
    : 0;
  const skillCoveragePct =
    totalSkills > 0 && skillGap
      ? Math.min(100, Math.round(((skillGap.existingSkills.length + acquiredCount) / totalSkills) * 100))
      : 0;

  const remainingGapHours = skillGap
    ? skillGap.missingSkills
        .filter((m) => !acquiredSkillIds.includes(m.id))
        .reduce((sum, m) => sum + Math.max(0, m.estimatedHours), 0)
    : 0;

  const monthlyHourBudget = Math.round((profile?.dailyHours ?? 2) * 30 * 10) / 10;
  let pacingStatus: PacingStatus = 'comfortable';
  if (monthlyHourBudget > 0 && remainingGapHours > monthlyHourBudget * 1.35) {
    pacingStatus = 'intensive';
  } else if (monthlyHourBudget > 0 && remainingGapHours > monthlyHourBudget) {
    pacingStatus = 'tight';
  }

  const totalMilestones = projects.reduce((sum, p) => sum + p.milestones.length, 0);
  const projectCompleted = projects.reduce(
    (sum, p) =>
      sum + p.milestones.filter((m) => completedMilestoneIds.includes(m.id)).length,
    0
  );
  const projectPct =
    totalMilestones > 0 ? Math.min(100, Math.round((projectCompleted / totalMilestones) * 100)) : 0;

  const statusValues = Object.values(opportunityStatuses);
  const savedCount = statusValues.filter((s) => s === 'Saved').length;
  const appliedCount = statusValues.filter((s) => s === 'Applied').length;
  const interviewingCount = statusValues.filter((s) => s === 'Interviewing').length;
  const interviewPracticedCount = Object.keys(interviewEvaluations ?? {}).length;

  // Transparent weighted Career Readiness Index:
  // 40% Skill Coverage + 35% Roadmap Execution + 25% Project Execution
  const readinessIndex = selectedCareer
    ? Math.round(skillCoveragePct * 0.4 + roadmapPct * 0.35 + projectPct * 0.25)
    : 0;

  const weeklyBreakdown: WeeklyVelocity[] = [1, 2, 3, 4].map((wk) => {
    const wkDays = roadmap?.days.filter((d) => d.week === wk) ?? [];
    const done = wkDays.filter((d) => completedDayNumbers.includes(d.day)).length;
    const total = wkDays.length || (wk === 4 ? 9 : 7);
    const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    return { week: wk, done, total, pct };
  });

  const nextPendingDay =
    roadmap?.days.find((d) => !completedDayNumbers.includes(d.day)) ?? null;

  return {
    totalDays,
    roadmapCompleted,
    roadmapPct,
    totalSkills,
    acquiredCount,
    skillCoveragePct,
    remainingGapHours,
    monthlyHourBudget,
    pacingStatus,
    totalMilestones,
    projectCompleted,
    projectPct,
    savedCount,
    appliedCount,
    interviewingCount,
    interviewPracticedCount,
    readinessIndex,
    weeklyBreakdown,
    nextPendingDay,
  };
}

export function generateCareerPlanMarkdown(
  workspace: CareerWorkspaceState,
  selectedCareer: CareerRecommendation | null
): string {
  const { profile, skillGap, acquiredSkillIds, roadmap, completedDayNumbers, projects, completedMilestoneIds } =
    workspace;
  const metrics = computeWorkspaceMetrics(workspace, selectedCareer);
  const lines: string[] = [];

  lines.push(`# CareerX Personal Career Plan`);
  if (profile) {
    lines.push(`- **Student**: ${profile.name} (${profile.currentYear} · ${profile.educationLevel})`);
    lines.push(`- **Institution / Stream**: ${profile.collegeAndBranch}`);
    lines.push(`- **Daily Study Budget**: ${profile.dailyHours} hrs/day (${metrics.monthlyHourBudget} hrs / 30 days)`);
    lines.push(`- **Goal**: ${profile.careerGoals}`);
  }
  if (selectedCareer) {
    lines.push(`- **Target Career**: ${selectedCareer.title} (${selectedCareer.domain} · ${selectedCareer.fitAlignment}% Match)`);
  }
  lines.push(`- **Current Career Readiness Index**: ${metrics.readinessIndex}%`);
  lines.push('');

  if (skillGap) {
    lines.push('## Skill Gap Audit');
    lines.push(`Coverage: ${metrics.skillCoveragePct}% · Remaining Estimated Hours: ${metrics.remainingGapHours}h`);
    lines.push('');
    for (const item of skillGap.missingSkills) {
      const done = acquiredSkillIds.includes(item.id);
      lines.push(`- [${done ? 'x' : ' '}] **${item.name}** (${item.priority} · ~${item.estimatedHours}h) — ${item.whyNeeded}`);
    }
    lines.push('');
  }

  if (roadmap) {
    lines.push(`## 30-Day Roadmap (${metrics.roadmapCompleted}/${metrics.totalDays} days completed)`);
    lines.push('');
    for (const wk of roadmap.weeks) {
      lines.push(`### Week ${wk.week}: ${wk.title}`);
      lines.push(`*Objective*: ${wk.objective} | *Deliverable*: ${wk.deliverable}`);
      const wkDays = roadmap.days.filter((d) => d.week === wk.week);
      for (const day of wkDays) {
        const done = completedDayNumbers.includes(day.day);
        lines.push(`- [${done ? 'x' : ' '}] **Day ${day.day}: ${day.title}** (${day.durationMinutes}m) — ${day.learningTask} *Practice*: ${day.practicalAssignment}`);
      }
      lines.push('');
    }
  }

  if (projects.length > 0) {
    lines.push('## Portfolio Projects');
    lines.push('');
    for (const proj of projects) {
      lines.push(`### ${proj.title} (${proj.difficulty} · ${proj.estimatedDuration})`);
      lines.push(`${proj.tagline}`);
      lines.push(`Stack: ${proj.techStack.join(', ')}`);
      for (const m of proj.milestones) {
        const done = completedMilestoneIds.includes(m.id);
        lines.push(`- [${done ? 'x' : ' '}] **${m.title}**: ${m.description}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}
