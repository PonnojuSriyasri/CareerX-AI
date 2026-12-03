export interface StudentProfile {
  id: string;
  name: string;
  educationLevel: string;
  collegeAndBranch: string;
  currentYear: string;
  technicalSkills: string[];
  interests: string[];
  preferredCareer: string;
  careerGoals: string;
  dailyHours: number;
  updatedAt: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  domain: string;
  fitAlignment: number;
  summary: string;
  whyItMatches: string;
  keyRoles: string[];
  growthOutlook: string;
  coreFocusAreas: string[];
}

export interface ExistingSkillItem {
  name: string;
  relevance: string;
  proficiencyEstimate: 'Strong' | 'Working' | 'Foundational';
}

export interface MissingSkillItem {
  id: string;
  name: string;
  priority: 'Critical' | 'High' | 'Moderate';
  category: string;
  estimatedHours: number;
  whyNeeded: string;
}

export interface SkillGapAnalysis {
  careerTitle: string;
  overallCoveragePercent: number;
  summary: string;
  existingSkills: ExistingSkillItem[];
  missingSkills: MissingSkillItem[];
  priorityOrder: string[];
}

export interface RoadmapResource {
  title: string;
  type: string;
  url?: string;
}

export interface RoadmapDay {
  day: number;
  week: number;
  title: string;
  topic: string;
  durationMinutes: number;
  learningTask: string;
  practicalAssignment: string;
  recommendedResources: RoadmapResource[];
}

export interface RoadmapWeek {
  week: number;
  title: string;
  objective: string;
  deliverable: string;
}

export interface CareerRoadmap {
  careerTitle: string;
  dailyHoursTarget: number;
  overview: string;
  weeks: RoadmapWeek[];
  days: RoadmapDay[];
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  tagline: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Capstone';
  estimatedDuration: string;
  objectives: string[];
  techStack: string[];
  skillGapsAddressed: string[];
  milestones: ProjectMilestone[];
}

export interface MockInterviewQuestion {
  id: string;
  question: string;
  focusArea: string;
  sampleApproach: string;
}

export interface IdentityKit {
  careerTitle: string;
  headline: string;
  linkedinSummary: string;
  resumeBullets: string[];
  mockInterviewQuestions: MockInterviewQuestion[];
  generatedAt: string;
}

export interface InterviewEvaluation {
  questionId: string;
  strengths: string[];
  improvements: string[];
  revisedSampleAnswer: string;
}

export type ApplicationStatus = 'None' | 'Saved' | 'Applied' | 'Interviewing';

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AdaptiveInsight {
  headline: string;
  nextBestAction: string;
  rationale: string;
  focusArea: string;
  generatedAt: string;
}

export interface CareerWorkspaceState {
  sessionId: string;
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  selectedCareerId: string | null;
  skillGap: SkillGapAnalysis | null;
  acquiredSkillIds: string[];
  roadmap: CareerRoadmap | null;
  completedDayNumbers: number[];
  projects: ProjectRecommendation[];
  activeProjectId: string | null;
  completedMilestoneIds: string[];
  identityKit: IdentityKit | null;
  interviewEvaluations: Record<string, InterviewEvaluation>;
  opportunityStatuses: Record<string, ApplicationStatus>;
  chatHistory: AgentMessage[];
  adaptiveInsight: AdaptiveInsight | null;
}

export type ModuleId =
  | 'dna'
  | 'careers'
  | 'skills'
  | 'roadmap'
  | 'projects'
  | 'opportunities'
  | 'identity'
  | 'agent'
  | 'progress';

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: 'Hackathon' | 'Internship' | 'Scholarship' | 'Competition';
  sourceType: 'Verified Portal' | 'Sample Demo';
  eligibilitySummary: string;
  targetYears: string[];
  relevantSkills: string[];
  deadlineLabel: string;
  format: string;
  rewardOrStipend: string;
  description: string;
  applicationUrl?: string;
  checklistSteps: string[];
}
