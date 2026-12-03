import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  AgentMessage,
  ApplicationStatus,
  CareerRecommendation,
  CareerWorkspaceState,
  IdentityKit,
  InterviewEvaluation,
  ProjectRecommendation,
  SkillGapAnalysis,
  StudentProfile,
} from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'workspaces.json');

function ensureStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify({}, null, 2), 'utf-8');
  }
}

function readStore(): Record<string, CareerWorkspaceState> {
  try {
    ensureStoreFile();
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    return JSON.parse(raw) as Record<string, CareerWorkspaceState>;
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, CareerWorkspaceState>): void {
  ensureStoreFile();
  fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured. Set the GEMINI_API_KEY environment variable (or add it in Settings > Secrets).'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('DEADLINE_EXCEEDED');
      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { statusCode?: number; status?: number; message?: string };
  const rawMessage = errObj?.message || 'Unexpected error communicating with Gemini AI.';
  if (errObj?.statusCode) {
    return { status: errObj.statusCode, message: rawMessage };
  }
  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('403')
  ) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected. Please verify the GEMINI_API_KEY environment variable.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
    return {
      status: 502,
      message: `Requested AI model (${MODEL_NAME}) was not found or is unavailable.`,
    };
  }
  return { status: 500, message: rawMessage };
}

function cleanJsonParse<T>(rawText: string | undefined, fallbackError: string): T {
  if (!rawText) {
    throw new Error(fallbackError);
  }
  const trimmed = rawText.trim();
  const withoutFences = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(withoutFences) as T;
}

function formatProfileContext(profile: StudentProfile): string {
  return [
    `Student Name: ${profile.name}`,
    `Education Level: ${profile.educationLevel}`,
    `Institution & Stream/Branch: ${profile.collegeAndBranch}`,
    `Current Stage / Year: ${profile.currentYear}`,
    `Existing Skills & Strengths: ${profile.technicalSkills.join(', ') || 'None specified yet'}`,
    `Interests & Domains: ${profile.interests.join(', ') || 'General exploration'}`,
    `Preferred Career Direction: ${profile.preferredCareer || 'Open to recommendations'}`,
    `Career Goals: ${profile.careerGoals}`,
    `Available Learning Time Per Day: ${profile.dailyHours} hours/day`,
  ].join('\n');
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, model: MODEL_NAME, geminiConfigured });
  });

  // Persistent workspace storage
  app.get('/api/workspace/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const store = readStore();
    const workspace = store[sessionId] ?? null;
    res.json({ workspace });
  });

  app.put('/api/workspace/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const body = req.body as CareerWorkspaceState;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid workspace payload.' });
      return;
    }
    const store = readStore();
    store[sessionId] = { ...body, sessionId };
    writeStore(store);
    res.json({ ok: true });
  });

  app.delete('/api/workspace/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const store = readStore();
    delete store[sessionId];
    writeStore(store);
    res.json({ ok: true });
  });

  // Module 2: AI Career Intelligence (3 career recommendations)
  app.post('/api/ai/recommend-careers', async (req, res) => {
    try {
      const { profile } = req.body as { profile?: StudentProfile };
      if (!profile || !profile.name) {
        res.status(400).json({ error: 'Student profile is required.' });
        return;
      }

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Analyse this student's Student DNA profile and recommend exactly 3 distinct, high-potential career paths tailored to their current academic stage (${profile.currentYear} / ${profile.educationLevel}), skills, interests, preferred direction, and career goals.\n\nIf the student is in Class 10 or Class 11–12 (Intermediate), recommend realistic academic streams, foundational degrees/tracks, and emerging long-term careers rather than assuming they already hold a college degree.\n\n${formatProfileContext(profile)}`,
          config: {
            systemInstruction:
              'You are CareerX Intelligence, an elite career strategist for school (Class 10/12), university, and early-career learners. Recommend exactly 3 distinct, realistic, high-growth career paths that directly reflect the student profile and academic stage. Avoid generic filler. Explain specifically WHY each career matches their actual stage, stream/branch, skills, and interests. Set fitAlignment as an integer between 65 and 98 reflecting realistic overlap.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      domain: { type: Type.STRING },
                      fitAlignment: { type: Type.INTEGER },
                      summary: { type: Type.STRING },
                      whyItMatches: { type: Type.STRING },
                      keyRoles: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      growthOutlook: { type: Type.STRING },
                      coreFocusAreas: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: [
                      'id',
                      'title',
                      'domain',
                      'fitAlignment',
                      'summary',
                      'whyItMatches',
                      'keyRoles',
                      'growthOutlook',
                      'coreFocusAreas',
                    ],
                  },
                },
              },
              required: ['recommendations'],
            },
          },
        })
      );

      const parsed = cleanJsonParse<{ recommendations: CareerRecommendation[] }>(
        response.text,
        'Failed to parse career recommendations from Gemini.'
      );
      res.json({ recommendations: parsed.recommendations.slice(0, 3) });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 3: Skill Gap Analyser
  app.post('/api/ai/skill-gap', async (req, res) => {
    try {
      const { profile, career } = req.body as {
        profile?: StudentProfile;
        career?: CareerRecommendation;
      };
      if (!profile || !career) {
        res.status(400).json({ error: 'Student profile and selected career are required.' });
        return;
      }

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Compare the student's existing profile against the stage-appropriate requirements for the target career path.\n\nStudent Profile:\n${formatProfileContext(profile)}\n\nSelected Target Career:\nTitle: ${career.title}\nDomain: ${career.domain}\nSummary: ${career.summary}\nCore Focus Areas: ${career.coreFocusAreas.join(', ')}`,
          config: {
            systemInstruction:
              'You are CareerX Skill Gap Analyser. Conduct a rigorous, honest comparison between the student current skills and realistic expectations for the selected career calibrated to their academic stage (including Class 10/12 foundations if high school, or internship/engineering readiness if undergraduate). Provide 4 to 6 existing/transferable skills from their profile, and 6 to 8 missing skills prioritized as Critical, High, or Moderate with realistic learning hours. Calculate overallCoveragePercent (0-100) honestly based on matched vs required skills. For proficiencyEstimate use strictly one of: Strong, Working, Foundational. For priority use strictly one of: Critical, High, Moderate.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                overallCoveragePercent: { type: Type.INTEGER },
                summary: { type: Type.STRING },
                existingSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      relevance: { type: Type.STRING },
                      proficiencyEstimate: { type: Type.STRING },
                    },
                    required: ['name', 'relevance', 'proficiencyEstimate'],
                  },
                },
                missingSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      category: { type: Type.STRING },
                      estimatedHours: { type: Type.INTEGER },
                      whyNeeded: { type: Type.STRING },
                    },
                    required: [
                      'id',
                      'name',
                      'priority',
                      'category',
                      'estimatedHours',
                      'whyNeeded',
                    ],
                  },
                },
                priorityOrder: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'careerTitle',
                'overallCoveragePercent',
                'summary',
                'existingSkills',
                'missingSkills',
                'priorityOrder',
              ],
            },
          },
        })
      );

      const parsed = cleanJsonParse<SkillGapAnalysis>(
        response.text,
        'Failed to parse skill gap analysis from Gemini.'
      );
      res.json({ skillGap: parsed });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 4: Dynamic 30-Day Career Roadmap
  app.post('/api/ai/roadmap', async (req, res) => {
    try {
      const { profile, career, skillGap, acquiredSkillNames } = req.body as {
        profile?: StudentProfile;
        career?: CareerRecommendation;
        skillGap?: SkillGapAnalysis | null;
        acquiredSkillNames?: string[];
      };

      if (!profile || !career) {
        res.status(400).json({ error: 'Student profile and target career are required.' });
        return;
      }

      const missingList = skillGap?.missingSkills
        .filter((s) => !(acquiredSkillNames ?? []).includes(s.name))
        .map((s) => `${s.name} (${s.priority})`)
        .join(', ');

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Create a complete, personalised 30-day learning roadmap (exactly 4 weeks and all 30 daily entries numbered 1 to 30) tailored to the student's academic stage (${profile.currentYear}) and daily time budget of ${profile.dailyHours} hours/day (${Math.round(profile.dailyHours * 60)} minutes/day).\n\nStudent Profile:\n${formatProfileContext(profile)}\n\nTarget Career: ${career.title}\nPriority Skill Gaps to Close: ${missingList || career.coreFocusAreas.join(', ')}\nRecently Acquired Skills: ${(acquiredSkillNames ?? []).join(', ') || 'None yet'}`,
          config: {
            systemInstruction:
              'You are CareerX Dynamic Roadmap Architect. Generate a complete 30-day action plan with 4 weekly milestones (Week 1: Days 1-7, Week 2: Days 8-14, Week 3: Days 15-21, Week 4: Days 22-30) and all 30 distinct daily entries (day 1 through day 30). Calibrate difficulty to the student academic stage (e.g. foundational concepts & mini-builds for Class 10/12 vs production depth for college). Keep each daily task concise, actionable, and strictly scaled to the student daily learning minutes. Include a concrete practical assignment each day and 1-2 well-known real documentation or course resource names (omit URL unless it is a canonical root official docs URL like https://react.dev, https://docs.python.org, https://pytorch.org/docs, https://developer.mozilla.org, https://www.khanacademy.org). Never invent fake deep URLs.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                dailyHoursTarget: { type: Type.NUMBER },
                overview: { type: Type.STRING },
                weeks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      week: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      objective: { type: Type.STRING },
                      deliverable: { type: Type.STRING },
                    },
                    required: ['week', 'title', 'objective', 'deliverable'],
                  },
                },
                days: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      day: { type: Type.INTEGER },
                      week: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      topic: { type: Type.STRING },
                      durationMinutes: { type: Type.INTEGER },
                      learningTask: { type: Type.STRING },
                      practicalAssignment: { type: Type.STRING },
                      recommendedResources: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            type: { type: Type.STRING },
                            url: { type: Type.STRING },
                          },
                          required: ['title', 'type'],
                        },
                      },
                    },
                    required: [
                      'day',
                      'week',
                      'title',
                      'topic',
                      'durationMinutes',
                      'learningTask',
                      'practicalAssignment',
                      'recommendedResources',
                    ],
                  },
                },
              },
              required: ['careerTitle', 'dailyHoursTarget', 'overview', 'weeks', 'days'],
            },
          },
        })
      );

      const parsed = cleanJsonParse<{
        careerTitle: string;
        dailyHoursTarget: number;
        overview: string;
        weeks: Array<{ week: number; title: string; objective: string; deliverable: string }>;
        days: Array<{
          day: number;
          week: number;
          title: string;
          topic: string;
          durationMinutes: number;
          learningTask: string;
          practicalAssignment: string;
          recommendedResources: Array<{ title: string; type: string; url?: string }>;
        }>;
      }>(response.text, 'Failed to parse 30-day roadmap from Gemini.');

      parsed.days.sort((a, b) => a.day - b.day);
      res.json({ roadmap: parsed });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 5: Project Architect
  app.post('/api/ai/projects', async (req, res) => {
    try {
      const { profile, career, skillGap } = req.body as {
        profile?: StudentProfile;
        career?: CareerRecommendation;
        skillGap?: SkillGapAnalysis | null;
      };

      if (!profile || !career) {
        res.status(400).json({ error: 'Student profile and target career are required.' });
        return;
      }

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Design 3 progressive, high-impact portfolio projects (one Foundation, one Intermediate, one Capstone) for this student (${profile.currentYear}) targeting ${career.title}.\n\nStudent Profile:\n${formatProfileContext(profile)}\n\nKey Skill Gaps:\n${skillGap?.missingSkills.map((s) => `${s.name} (${s.priority})`).join(', ') || career.coreFocusAreas.join(', ')}`,
          config: {
            systemInstruction:
              'You are CareerX Project Architect. Design 3 innovative, realistic, resume-differentiating projects calibrated to the student academic stage (accessible & inspiring if Class 10/12; engineering-grade if college) that bridge their current skills with their target career. Avoid generic todo apps or basic clones. Each project must have difficulty strictly set to Foundation, Intermediate, or Capstone, concrete objectives, specific techStack, skillGapsAddressed, and 4 actionable implementation milestones with unique IDs.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                projects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      tagline: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      estimatedDuration: { type: Type.STRING },
                      objectives: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      techStack: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      skillGapsAddressed: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      milestones: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            description: { type: Type.STRING },
                          },
                          required: ['id', 'title', 'description'],
                        },
                      },
                    },
                    required: [
                      'id',
                      'title',
                      'tagline',
                      'difficulty',
                      'estimatedDuration',
                      'objectives',
                      'techStack',
                      'skillGapsAddressed',
                      'milestones',
                    ],
                  },
                },
              },
              required: ['projects'],
            },
          },
        })
      );

      const parsed = cleanJsonParse<{ projects: unknown[] }>(
        response.text,
        'Failed to parse project recommendations from Gemini.'
      );
      res.json({ projects: parsed.projects.slice(0, 3) });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 7: Professional Identity & Mock Interview Kit
  app.post('/api/ai/identity-kit', async (req, res) => {
    try {
      const { profile, career, projects, completedMilestoneIds } = req.body as {
        profile?: StudentProfile;
        career?: CareerRecommendation;
        projects?: ProjectRecommendation[];
        completedMilestoneIds?: string[];
      };

      if (!profile || !career) {
        res.status(400).json({ error: 'Student profile and selected career are required.' });
        return;
      }

      const projectSummary = (projects ?? [])
        .map((p) => {
          const done = p.milestones.filter((m) =>
            (completedMilestoneIds ?? []).includes(m.id)
          ).length;
          return `${p.title} (${p.difficulty}, ${done}/${p.milestones.length} milestones, Stack: ${p.techStack.join(', ')})`;
        })
        .join('\n');

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Generate a tailored Professional Identity Kit and 3 realistic mock interview / admission-panel questions for this student.\n\nStudent Profile:\n${formatProfileContext(profile)}\n\nTarget Career: ${career.title}\n\nPlanned/Active Projects:\n${projectSummary || 'None generated yet'}`,
          config: {
            systemInstruction:
              'You are CareerX Professional Identity & Interview Coach. Craft: (1) a crisp LinkedIn/Portfolio headline, (2) a concise 3-4 sentence professional bio/about section grounded in their actual stage and goals (never invent fake companies or fake metrics), (3) 4 strong, honest resume/portfolio bullet points framing their real skills and planned/active projects, and (4) 3 targeted mock interview questions (calibrated to Class 10/12 scholarship/program interviews or college internship interviews depending on stage) with focusArea and a concise sampleApproach.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                headline: { type: Type.STRING },
                linkedinSummary: { type: Type.STRING },
                resumeBullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                mockInterviewQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      question: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                      sampleApproach: { type: Type.STRING },
                    },
                    required: ['id', 'question', 'focusArea', 'sampleApproach'],
                  },
                },
              },
              required: [
                'careerTitle',
                'headline',
                'linkedinSummary',
                'resumeBullets',
                'mockInterviewQuestions',
              ],
            },
          },
        })
      );

      const parsed = cleanJsonParse<Omit<IdentityKit, 'generatedAt'>>(
        response.text,
        'Failed to parse identity kit from Gemini.'
      );
      res.json({
        identityKit: {
          ...parsed,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/evaluate-interview', async (req, res) => {
    try {
      const { profile, career, questionId, question, answer } = req.body as {
        profile?: StudentProfile;
        career?: CareerRecommendation;
        questionId?: string;
        question?: string;
        answer?: string;
      };

      if (!question || !answer?.trim()) {
        res.status(400).json({ error: 'Please write your interview response first.' });
        return;
      }

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Evaluate the student's mock interview response.\n\nStudent Stage: ${profile?.currentYear ?? 'Student'} (${profile?.educationLevel ?? ''})\nTarget Career: ${career?.title ?? 'General Tech'}\nQuestion: ${question}\nStudent Answer: ${answer.trim()}`,
          config: {
            systemInstruction:
              'You are CareerX Mock Interview Evaluator. Give honest, constructive, specific feedback: 2-3 concrete strengths, 2-3 actionable improvements, and a polished revisedSampleAnswer that preserves the student actual experience without inventing fake credentials.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                revisedSampleAnswer: { type: Type.STRING },
              },
              required: ['strengths', 'improvements', 'revisedSampleAnswer'],
            },
          },
        })
      );

      const parsed = cleanJsonParse<Omit<InterviewEvaluation, 'questionId'>>(
        response.text,
        'Failed to evaluate interview response.'
      );
      res.json({
        evaluation: {
          questionId: questionId ?? 'q1',
          ...parsed,
        },
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 8: AI Career Agent (Context-aware multi-turn conversation)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const {
        message,
        history,
        profile,
        selectedCareer,
        skillGap,
        completedDays,
        completedMilestonesCount,
        totalMilestonesCount,
        acquiredSkills,
        opportunityStatuses,
      } = req.body as {
        message?: string;
        history?: AgentMessage[];
        profile?: StudentProfile | null;
        selectedCareer?: CareerRecommendation | null;
        skillGap?: SkillGapAnalysis | null;
        completedDays?: number[];
        completedMilestonesCount?: number;
        totalMilestonesCount?: number;
        acquiredSkills?: string[];
        opportunityStatuses?: Record<string, ApplicationStatus>;
      };

      if (!message || !message.trim()) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }

      const contextLines: string[] = [];
      if (profile) {
        contextLines.push('=== STUDENT DNA ===');
        contextLines.push(formatProfileContext(profile));
      }
      if (selectedCareer) {
        contextLines.push('\n=== SELECTED CAREER PATH ===');
        contextLines.push(
          `Title: ${selectedCareer.title} (${selectedCareer.domain})\nWhy it matched: ${selectedCareer.whyItMatches}`
        );
      }
      if (skillGap) {
        const remainingGaps = skillGap.missingSkills
          .filter((s) => !(acquiredSkills ?? []).includes(s.name))
          .map((s) => `${s.name} [${s.priority}]`);
        contextLines.push('\n=== SKILL GAP SNAPSHOT ===');
        contextLines.push(`Initial Coverage: ${skillGap.overallCoveragePercent}%`);
        contextLines.push(
          `Acquired Since Analysis: ${(acquiredSkills ?? []).join(', ') || 'None yet'}`
        );
        contextLines.push(
          `Remaining Missing Skills: ${remainingGaps.join(', ') || 'All identified gaps closed!'}`
        );
      }
      const oppEntries = Object.entries(opportunityStatuses ?? {}).filter(
        ([, status]) => status !== 'None'
      );
      contextLines.push('\n=== LIVE PROGRESS ===');
      contextLines.push(`Roadmap Days Completed: ${(completedDays ?? []).length} / 30`);
      contextLines.push(
        `Project Milestones Completed: ${completedMilestonesCount ?? 0} / ${totalMilestonesCount ?? 0}`
      );
      if (oppEntries.length > 0) {
        contextLines.push(
          `Tracked Opportunities: ${oppEntries.map(([id, st]) => `${id} (${st})`).join(', ')}`
        );
      }

      const recentHistory = (history ?? [])
        .slice(-10)
        .map((m) => `${m.role === 'user' ? 'Student' : 'CareerX Agent'}: ${m.content}`)
        .join('\n\n');

      const prompt = recentHistory
        ? `Previous Conversation:\n${recentHistory}\n\nStudent's New Question:\n${message.trim()}`
        : `Student's Question:\n${message.trim()}`;

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction: `You are the CareerX AI Career Agent—a sharp, encouraging, strategic career mentor embedded in the student's CareerOS workspace.
You have real-time access to this student's profile, selected career, skill gaps, tracked opportunities, and progress:
${contextLines.join('\n')}

Guidelines:
- Ground every recommendation in their specific Student DNA, academic stage (e.g. Class 10/12 vs college), daily hours, and live progress.
- Give concrete, actionable next steps rather than generic advice.
- Keep responses well-structured with clear headings or concise bullet points (clean markdown, max ~250 words unless deeper technical detail is requested).
- Never fabricate application URLs or fake deadlines.`,
          },
        })
      );

      res.json({ reply: response.text ?? 'I could not generate a response. Please try again.' });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 9: Adaptive Progress Intelligence Insight
  app.post('/api/ai/adapt-insight', async (req, res) => {
    try {
      const {
        profile,
        selectedCareer,
        skillGap,
        completedDays,
        acquiredSkills,
        completedMilestones,
        trackedOpportunitiesCount,
      } = req.body as {
        profile?: StudentProfile;
        selectedCareer?: CareerRecommendation;
        skillGap?: SkillGapAnalysis | null;
        completedDays?: number[];
        acquiredSkills?: string[];
        completedMilestones?: string[];
        trackedOpportunitiesCount?: number;
      };

      if (!profile || !selectedCareer) {
        res.status(400).json({ error: 'Student profile and selected career are required.' });
        return;
      }

      const ai = getGenAIClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Evaluate the student's live execution progress and produce an adaptive next-best-action recommendation.\n\nProfile:\n${formatProfileContext(profile)}\nTarget Career: ${selectedCareer.title}\nRoadmap Days Completed: ${(completedDays ?? []).length}/30 (Days: ${(completedDays ?? []).join(', ') || 'none'})\nNewly Acquired Skills: ${(acquiredSkills ?? []).join(', ') || 'none'}\nProject Milestones Completed: ${(completedMilestones ?? []).length}\nTracked Opportunities (Saved/Applied): ${trackedOpportunitiesCount ?? 0}\nRemaining Critical/High Gaps: ${
            skillGap?.missingSkills
              .filter((s) => !(acquiredSkills ?? []).includes(s.name))
              .slice(0, 5)
              .map((s) => s.name)
              .join(', ') || 'None'
          }`,
          config: {
            systemInstruction:
              'You are CareerX Progress Intelligence. Adapt your recommendation directly to what the student has completed so far (or help them start strongly if 0 completed). Return concise, concrete guidance calibrated to their academic stage.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                nextBestAction: { type: Type.STRING },
                rationale: { type: Type.STRING },
                focusArea: { type: Type.STRING },
              },
              required: ['headline', 'nextBestAction', 'rationale', 'focusArea'],
            },
          },
        })
      );

      const parsed = cleanJsonParse<{
        headline: string;
        nextBestAction: string;
        rationale: string;
        focusArea: string;
      }>(response.text, 'Failed to parse adaptive insight from Gemini.');

      res.json({
        insight: {
          ...parsed,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Vite dev middleware or static production serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerX server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

createServer().catch((err) => {
  console.error('Failed to start CareerX server:', err);
  process.exit(1);
});
