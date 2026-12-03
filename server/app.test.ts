import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, type AiModelClient } from './app.ts';

const SAMPLE_PROFILE = {
  id: 'dna_test_1',
  name: 'Ananya Reddy',
  educationLevel: 'High School (Class 10 / Secondary)',
  collegeAndBranch: 'Narayana High School — Maths & Computing',
  currentYear: 'Class 10',
  technicalSkills: ['Mathematics', 'Python', 'HTML & CSS'],
  interests: ['Artificial Intelligence', 'Product & UI Design'],
  preferredCareer: 'AI Product Engineer',
  careerGoals: 'Explore stream options after Class 10 and build my first portfolio project.',
  dailyHours: 2,
  updatedAt: '2026-12-03T00:00:00.000Z',
};

const SAMPLE_CAREER = {
  id: 'car_1',
  title: 'AI Systems & Product Engineer',
  domain: 'Artificial Intelligence',
  fitAlignment: 92,
  summary: 'Designs intelligent user-facing software powered by machine learning.',
  whyItMatches: 'Matches your Python, Maths, and UI design curiosity.',
  keyRoles: ['AI Engineer', 'ML Product Developer'],
  growthOutlook: 'High long-term demand across software and research.',
  coreFocusAreas: ['Python Foundations', 'APIs', 'Applied ML'],
};

describe('CareerX Express API & Security Contracts', () => {
  const tempDirs: string[] = [];

  function makeTempDataDir(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'careerx-test-'));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop()!;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('returns health check and iframe-safe security headers without x-powered-by', async () => {
    const app = createApp({ dataDir: makeTempDataDir() });
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, model: 'gemini-4-hydrogen' });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-frame-options']).toBeUndefined();
  });

  it('rejects malformed, traversal, and prototype-pollution session IDs', async () => {
    const app = createApp({ dataDir: makeTempDataDir() });

    const invalidIds = ['short', '__proto__', 'constructor', 'bad$id!!', '..%2Fetc'];
    for (const badId of invalidIds) {
      const res = await request(app).get(`/api/workspace/${badId}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Invalid/i);
    }
  });

  it('persists, reads, and deletes a student workspace cleanly per session', async () => {
    const app = createApp({ dataDir: makeTempDataDir() });
    const sessionId = 'stu_valid_session_123';

    const emptyRes = await request(app).get(`/api/workspace/${sessionId}`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.workspace).toBeNull();

    const payload = {
      sessionId,
      profile: SAMPLE_PROFILE,
      recommendations: [SAMPLE_CAREER],
      selectedCareerId: SAMPLE_CAREER.id,
      skillGap: null,
      acquiredSkillIds: ['sk_1'],
      roadmap: null,
      completedDayNumbers: [1, 2],
      projects: [],
      activeProjectId: null,
      completedMilestoneIds: [],
      identityKit: null,
      interviewEvaluations: {},
      opportunityStatuses: { 'verified-hackclub': 'Saved' },
      chatHistory: [],
      adaptiveInsight: null,
    };

    const putRes = await request(app).put(`/api/workspace/${sessionId}`).send(payload);
    expect(putRes.status).toBe(200);
    expect(putRes.body.ok).toBe(true);

    const getRes = await request(app).get(`/api/workspace/${sessionId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.workspace.profile.name).toBe('Ananya Reddy');
    expect(getRes.body.workspace.completedDayNumbers).toEqual([1, 2]);
    expect(getRes.body.workspace.opportunityStatuses['verified-hackclub']).toBe('Saved');

    const delRes = await request(app).delete(`/api/workspace/${sessionId}`);
    expect(delRes.status).toBe(200);

    const afterDelRes = await request(app).get(`/api/workspace/${sessionId}`);
    expect(afterDelRes.body.workspace).toBeNull();
  });

  it('validates inputs strictly on AI endpoints', async () => {
    const mockAi: AiModelClient = {
      generateContent: async () => ({ text: '{}' }),
    };
    const app = createApp({ dataDir: makeTempDataDir(), getAiClient: () => mockAi });

    const recBad = await request(app).post('/api/ai/recommend-careers').send({ profile: { name: 'A' } });
    expect(recBad.status).toBe(400);

    const skillBad = await request(app)
      .post('/api/ai/skill-gap')
      .send({ profile: SAMPLE_PROFILE });
    expect(skillBad.status).toBe(400);

    const chatBad = await request(app).post('/api/ai/chat').send({ message: '   ' });
    expect(chatBad.status).toBe(400);

    const evalBad = await request(app)
      .post('/api/ai/evaluate-interview')
      .send({ question: 'Why AI?', answer: '' });
    expect(evalBad.status).toBe(400);
  });

  it('generates structured career recommendations and strips unsafe roadmap URLs', async () => {
    const mockAi: AiModelClient = {
      generateContent: async ({ contents }) => {
        if (contents.includes('exactly 3 distinct, high-potential career paths')) {
          return {
            text: JSON.stringify({
              recommendations: [SAMPLE_CAREER],
            }),
          };
        }
        if (contents.includes('30-day learning roadmap')) {
          return {
            text: JSON.stringify({
              careerTitle: SAMPLE_CAREER.title,
              dailyHoursTarget: 2,
              overview: 'Focused 30-day starter plan',
              weeks: [
                { week: 1, title: 'Foundations', objective: 'Basics', deliverable: 'Mini CLI' },
              ],
              days: [
                {
                  day: 1,
                  week: 1,
                  title: 'Python Setup',
                  topic: 'Python',
                  durationMinutes: 90,
                  learningTask: 'Install Python and run scripts',
                  practicalAssignment: 'Write a calculator CLI',
                  recommendedResources: [
                    { title: 'Python Docs', type: 'Docs', url: 'https://docs.python.org/3/' },
                    { title: 'Malicious Link', type: 'Docs', url: 'javascript:alert(1)' },
                  ],
                },
              ],
            }),
          };
        }
        return { text: JSON.stringify({ reply: 'Focus on Day 1 Python setup first.' }) };
      },
    };

    const app = createApp({ dataDir: makeTempDataDir(), getAiClient: () => mockAi });

    const recRes = await request(app)
      .post('/api/ai/recommend-careers')
      .send({ profile: SAMPLE_PROFILE });
    expect(recRes.status).toBe(200);
    expect(recRes.body.recommendations).toHaveLength(1);
    expect(recRes.body.recommendations[0].title).toBe(SAMPLE_CAREER.title);

    const roadmapRes = await request(app)
      .post('/api/ai/roadmap')
      .send({ profile: SAMPLE_PROFILE, career: SAMPLE_CAREER, skillGap: null, acquiredSkillNames: [] });
    expect(roadmapRes.status).toBe(200);
    const resources = roadmapRes.body.roadmap.days[0].recommendedResources;
    expect(resources[0].url).toBe('https://docs.python.org/3/');
    expect(resources[1].url).toBeUndefined();

    const chatRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'What should I do first?', profile: SAMPLE_PROFILE });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.reply).toContain('Python');
  });

  it('enforces sliding-window rate limiting on AI endpoints', async () => {
    const mockAi: AiModelClient = {
      generateContent: async () => ({ text: 'OK' }),
    };
    const app = createApp({
      dataDir: makeTempDataDir(),
      getAiClient: () => mockAi,
      rateLimit: { windowMs: 60_000, maxRequests: 2, enabled: true },
    });

    const first = await request(app).post('/api/ai/chat').send({ message: 'Hi 1' });
    const second = await request(app).post('/api/ai/chat').send({ message: 'Hi 2' });
    const third = await request(app).post('/api/ai/chat').send({ message: 'Hi 3' });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(third.headers['retry-after']).toBeDefined();
  });
});
