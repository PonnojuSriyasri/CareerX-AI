import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES_CATALOG } from '../data/opportunities';
import {
  computeWorkspaceMetrics,
  generateCareerPlanMarkdown,
  isOpportunityEligibleForStage,
  isSafeExternalUrl,
} from './careerAnalytics';
import type { CareerRecommendation, CareerWorkspaceState, StudentProfile } from '../types/career';

const BASE_PROFILE: StudentProfile = {
  id: 'p1',
  name: 'Aarav Sharma',
  educationLevel: 'Undergraduate (B.Tech / B.E.)',
  collegeAndBranch: 'NIT — CSE',
  currentYear: '3rd Year',
  technicalSkills: ['Python', 'React', 'SQL'],
  interests: ['Artificial Intelligence'],
  preferredCareer: 'AI Engineer',
  careerGoals: 'Ship production AI projects and earn a summer engineering internship.',
  dailyHours: 2,
  updatedAt: '2026-12-03T00:00:00.000Z',
};

const BASE_CAREER: CareerRecommendation = {
  id: 'c1',
  title: 'AI Systems Engineer',
  domain: 'AI',
  fitAlignment: 90,
  summary: 'Builds LLM systems',
  whyItMatches: 'Matches React + Python',
  keyRoles: ['AI Engineer'],
  growthOutlook: 'High',
  coreFocusAreas: ['APIs', 'Eval'],
};

describe('careerAnalytics helpers', () => {
  it('validates external URLs safely and blocks script/data schemes', () => {
    expect(isSafeExternalUrl('https://hackclub.com/')).toBe(true);
    expect(isSafeExternalUrl('http://example.org/docs')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,<script>')).toBe(false);
    expect(isSafeExternalUrl('/relative/path')).toBe(false);
    expect(isSafeExternalUrl(undefined)).toBe(false);
  });

  it('computes Career Readiness Index, skill coverage, and pacing status accurately', () => {
    const workspace: CareerWorkspaceState = {
      sessionId: 'sess_123456',
      profile: BASE_PROFILE,
      recommendations: [BASE_CAREER],
      selectedCareerId: BASE_CAREER.id,
      skillGap: {
        careerTitle: BASE_CAREER.title,
        overallCoveragePercent: 50,
        summary: 'Strong base',
        existingSkills: [
          { name: 'Python', relevance: 'Core', proficiencyEstimate: 'Strong' },
          { name: 'React', relevance: 'UI', proficiencyEstimate: 'Working' },
        ],
        missingSkills: [
          {
            id: 'm1',
            name: 'Evaluation Harnesses',
            priority: 'Critical',
            category: 'AI',
            estimatedHours: 25,
            whyNeeded: 'Test LLM quality',
          },
          {
            id: 'm2',
            name: 'Docker',
            priority: 'High',
            category: 'Infra',
            estimatedHours: 20,
            whyNeeded: 'Containerize apps',
          },
        ],
        priorityOrder: ['Evaluation Harnesses', 'Docker'],
      },
      acquiredSkillIds: ['m1'],
      roadmap: null,
      completedDayNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], // 15/30 = 50%
      projects: [
        {
          id: 'pr1',
          title: 'Eval Bench',
          tagline: 'LLM evaluator',
          difficulty: 'Intermediate',
          estimatedDuration: '2 weeks',
          objectives: ['Evaluate prompts'],
          techStack: ['TypeScript'],
          skillGapsAddressed: ['Evaluation Harnesses'],
          milestones: [
            { id: 'ms1', title: 'Setup', description: 'Init' },
            { id: 'ms2', title: 'Run', description: 'Execute' },
          ],
        },
      ],
      activeProjectId: 'pr1',
      completedMilestoneIds: ['ms1'], // 1/2 = 50%
      identityKit: null,
      interviewEvaluations: {
        q1: {
          questionId: 'q1',
          strengths: ['Clear structure'],
          improvements: ['Add latency numbers'],
          revisedSampleAnswer: 'Revised answer',
        },
      },
      opportunityStatuses: { 'verified-gsoc': 'Applied', 'verified-mlh': 'Saved' },
      chatHistory: [],
      adaptiveInsight: null,
    };

    const metrics = computeWorkspaceMetrics(workspace, BASE_CAREER);

    // Existing (2) + Acquired (1) / Total (4) = 75%
    expect(metrics.skillCoveragePct).toBe(75);
    expect(metrics.roadmapPct).toBe(50);
    expect(metrics.projectPct).toBe(50);
    // Weighted Readiness: 75*0.4 + 50*0.35 + 50*0.25 = 30 + 17.5 + 12.5 = 60
    expect(metrics.readinessIndex).toBe(60);
    expect(metrics.remainingGapHours).toBe(20);
    expect(metrics.monthlyHourBudget).toBe(60);
    expect(metrics.pacingStatus).toBe('comfortable');
    expect(metrics.interviewPracticedCount).toBe(1);
    expect(metrics.appliedCount).toBe(1);
    expect(metrics.savedCount).toBe(1);
  });

  it('matches opportunity eligibility accurately to Class 10 vs 3rd Year students', () => {
    const class10Profile: StudentProfile = { ...BASE_PROFILE, currentYear: 'Class 10' };
    const hackClub = OPPORTUNITIES_CATALOG.find((o) => o.id === 'verified-hackclub')!;
    const gsoc = OPPORTUNITIES_CATALOG.find((o) => o.id === 'verified-gsoc')!;

    expect(isOpportunityEligibleForStage(hackClub, class10Profile)).toBe(true);
    expect(isOpportunityEligibleForStage(gsoc, class10Profile)).toBe(false);
    expect(isOpportunityEligibleForStage(gsoc, BASE_PROFILE)).toBe(true);
  });

  it('exports a clean Markdown personal career plan from workspace state', () => {
    const workspace: CareerWorkspaceState = {
      sessionId: 'sess_123456',
      profile: BASE_PROFILE,
      recommendations: [BASE_CAREER],
      selectedCareerId: BASE_CAREER.id,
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

    const md = generateCareerPlanMarkdown(workspace, BASE_CAREER);
    expect(md).toContain('# CareerX Personal Career Plan');
    expect(md).toContain('Aarav Sharma');
    expect(md).toContain('AI Systems Engineer');
  });
});
