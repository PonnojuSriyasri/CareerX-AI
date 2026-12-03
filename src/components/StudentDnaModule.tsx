import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Plus, Sparkles, X } from 'lucide-react';
import type { StudentProfile } from '../types/career';
import { ErrorAlert } from './ui/ModuleFeedback';

interface StudentDnaModuleProps {
  profile: StudentProfile | null;
  prefillPreset: 'class10' | 'college' | null;
  onSaveProfile: (profile: StudentProfile, autoRecommend: boolean) => Promise<void>;
  isGeneratingCareers: boolean;
  apiError: string | null;
}

const EDUCATION_LEVELS = [
  'High School (Class 10 / Secondary)',
  'Senior Secondary (Class 11–12 / Intermediate)',
  'Undergraduate (B.Tech / B.E.)',
  'Undergraduate (B.Sc / BCA)',
  'Postgraduate (M.Tech / MS / MCA)',
  'Diploma / Polytechnic',
  'Self-Taught / Bootcamp',
];

const YEAR_OPTIONS = [
  'Class 10',
  'Class 11–12',
  '1st Year',
  '2nd Year',
  '3rd Year',
  'Final Year',
  'Graduate',
];

const SKILL_SUGGESTIONS = [
  'Mathematics',
  'Problem Solving',
  'HTML & CSS',
  'Python',
  'TypeScript',
  'JavaScript',
  'React',
  'Node.js',
  'C++',
  'SQL',
  'Git',
  'PyTorch',
  'Docker',
  'UI/UX Design',
];

const INTEREST_SUGGESTIONS = [
  'Artificial Intelligence',
  'Full-Stack Systems',
  'Product & UI Design',
  'Science & Robotics',
  'Cloud & DevOps',
  'Cybersecurity',
  'Data Science',
  'FinTech',
  'Game / Interactive Media',
];

const DAILY_HOURS_OPTIONS = [
  { label: '1 hr / day', value: 1 },
  { label: '1.5 hrs / day', value: 1.5 },
  { label: '2 hrs / day', value: 2 },
  { label: '3 hrs / day', value: 3 },
  { label: '4+ hrs / day', value: 4 },
];

export const CLASS10_DEMO_FORM = {
  name: 'Ananya Reddy',
  educationLevel: 'High School (Class 10 / Secondary)',
  collegeAndBranch: 'Narayana High School — Maths, Science & Computing Club',
  currentYear: 'Class 10',
  technicalSkills: ['Mathematics', 'Problem Solving', 'HTML & CSS', 'Python', 'UI/UX Design'],
  interests: ['Artificial Intelligence', 'Product & UI Design', 'Science & Robotics'],
  preferredCareer: 'Undecided — Help me choose stream & career path',
  careerGoals:
    'Just finished Class 10 and want clarity on which Class 11–12 stream to choose, foundational tech skills to learn this month, and beginner hackathons or Olympiads to join.',
  dailyHours: 1.5,
};

export const COLLEGE_DEMO_FORM = {
  name: 'Aarav Sharma',
  educationLevel: 'Undergraduate (B.Tech / B.E.)',
  collegeAndBranch: 'NIT Surathkal — Computer Science & Engineering',
  currentYear: '3rd Year',
  technicalSkills: ['Python', 'JavaScript', 'React', 'SQL', 'Git', 'Data Structures'],
  interests: ['Artificial Intelligence', 'Full-Stack Systems', 'Cloud & DevOps'],
  preferredCareer: 'AI Systems & Full-Stack Engineer',
  careerGoals:
    'Secure a high-impact summer engineering internship building production LLM applications and graduate into an AI product engineering role.',
  dailyHours: 2,
};

export const StudentDnaModule: React.FC<StudentDnaModuleProps> = ({
  profile,
  prefillPreset,
  onSaveProfile,
  isGeneratingCareers,
  apiError,
}) => {
  const initialPreset =
    prefillPreset === 'class10'
      ? CLASS10_DEMO_FORM
      : prefillPreset === 'college'
        ? COLLEGE_DEMO_FORM
        : null;

  const [name, setName] = useState(profile?.name ?? initialPreset?.name ?? '');
  const [educationLevel, setEducationLevel] = useState(
    profile?.educationLevel ?? initialPreset?.educationLevel ?? EDUCATION_LEVELS[2]
  );
  const [collegeAndBranch, setCollegeAndBranch] = useState(
    profile?.collegeAndBranch ?? initialPreset?.collegeAndBranch ?? ''
  );
  const [currentYear, setCurrentYear] = useState(
    profile?.currentYear ?? initialPreset?.currentYear ?? '2nd Year'
  );
  const [technicalSkills, setTechnicalSkills] = useState<string[]>(
    profile?.technicalSkills ?? initialPreset?.technicalSkills ?? []
  );
  const [skillInput, setSkillInput] = useState('');
  const [interests, setInterests] = useState<string[]>(
    profile?.interests ?? initialPreset?.interests ?? []
  );
  const [interestInput, setInterestInput] = useState('');
  const [preferredCareer, setPreferredCareer] = useState(
    profile?.preferredCareer ?? initialPreset?.preferredCareer ?? ''
  );
  const [careerGoals, setCareerGoals] = useState(
    profile?.careerGoals ?? initialPreset?.careerGoals ?? ''
  );
  const [dailyHours, setDailyHours] = useState<number>(
    profile?.dailyHours ?? initialPreset?.dailyHours ?? 2
  );
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const nameRef = useRef<HTMLInputElement | null>(null);
  const collegeRef = useRef<HTMLInputElement | null>(null);
  const skillsRef = useRef<HTMLInputElement | null>(null);
  const interestsRef = useRef<HTMLInputElement | null>(null);
  const goalsRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!profile && prefillPreset) {
      const data = prefillPreset === 'class10' ? CLASS10_DEMO_FORM : COLLEGE_DEMO_FORM;
      setName(data.name);
      setEducationLevel(data.educationLevel);
      setCollegeAndBranch(data.collegeAndBranch);
      setCurrentYear(data.currentYear);
      setTechnicalSkills([...data.technicalSkills]);
      setInterests([...data.interests]);
      setPreferredCareer(data.preferredCareer);
      setCareerGoals(data.careerGoals);
      setDailyHours(data.dailyHours);
      setValidationErrors({});
    }
  }, [prefillPreset, profile]);

  const applyDemoStudent = (preset: 'class10' | 'college') => {
    const data = preset === 'class10' ? CLASS10_DEMO_FORM : COLLEGE_DEMO_FORM;
    setName(data.name);
    setEducationLevel(data.educationLevel);
    setCollegeAndBranch(data.collegeAndBranch);
    setCurrentYear(data.currentYear);
    setTechnicalSkills([...data.technicalSkills]);
    setInterests([...data.interests]);
    setPreferredCareer(data.preferredCareer);
    setCareerGoals(data.careerGoals);
    setDailyHours(data.dailyHours);
    setValidationErrors({});
  };

  const addSkill = (rawSkill: string) => {
    const cleaned = rawSkill.trim();
    if (!cleaned) return;
    if (!technicalSkills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setTechnicalSkills((prev) => [...prev, cleaned]);
    }
    setSkillInput('');
    setValidationErrors((prev) => ({ ...prev, technicalSkills: '' }));
  };

  const removeSkill = (skill: string) => {
    setTechnicalSkills((prev) => prev.filter((s) => s !== skill));
  };

  const addInterest = (rawInterest: string) => {
    const cleaned = rawInterest.trim();
    if (!cleaned) return;
    if (!interests.some((i) => i.toLowerCase() === cleaned.toLowerCase())) {
      setInterests((prev) => [...prev, cleaned]);
    }
    setInterestInput('');
    setValidationErrors((prev) => ({ ...prev, interests: '' }));
  };

  const removeInterest = (interest: string) => {
    setInterests((prev) => prev.filter((i) => i !== interest));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = 'Please enter your full name.';
    if (collegeAndBranch.trim().length < 3)
      errs.collegeAndBranch = 'Enter your school/college and stream or branch.';
    if (technicalSkills.length === 0)
      errs.technicalSkills = 'Add at least one skill or academic strength.';
    if (interests.length === 0) errs.interests = 'Select or add at least one career interest.';
    if (careerGoals.trim().length < 10)
      errs.careerGoals = 'Describe your career goals in at least a short sentence.';

    setValidationErrors(errs);

    if (errs.name) nameRef.current?.focus();
    else if (errs.collegeAndBranch) collegeRef.current?.focus();
    else if (errs.technicalSkills) skillsRef.current?.focus();
    else if (errs.interests) interestsRef.current?.focus();
    else if (errs.careerGoals) goalsRef.current?.focus();

    return Object.keys(errs).length === 0;
  };

  const submitProfile = async (autoRecommend: boolean) => {
    if (!validate()) return;

    const newProfile: StudentProfile = {
      id: profile?.id ?? `dna_${Date.now()}`,
      name: name.trim(),
      educationLevel,
      collegeAndBranch: collegeAndBranch.trim(),
      currentYear,
      technicalSkills,
      interests,
      preferredCareer: preferredCareer.trim() || 'Open to AI-recommended paths',
      careerGoals: careerGoals.trim(),
      dailyHours,
      updatedAt: new Date().toISOString(),
    };

    await onSaveProfile(newProfile, autoRecommend);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 glass-surface rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-cyan-300">Module 01 · Student DNA</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {profile ? `${profile.name}'s Student DNA` : 'Calibrate Your Student DNA'}
              </h1>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                Built for both Class 10 / Intermediate students choosing streams and engineering
                students preparing for internships. Update anytime to adapt your roadmap.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyDemoStudent('class10')}
                className="px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Demo: Class 10
              </button>
              <button
                type="button"
                onClick={() => applyDemoStudent('college')}
                className="px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Demo: B.Tech
              </button>
            </div>
          </div>

          {profile && (
            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="text-slate-300">Academic Stage</p>
                <p className="mt-0.5 font-medium text-slate-100 truncate">{profile.currentYear}</p>
              </div>
              <div>
                <p className="text-slate-300">Tracked Skills</p>
                <p className="mt-0.5 font-mono font-semibold text-cyan-300 tabular-nums">
                  {profile.technicalSkills.length} Skills
                </p>
              </div>
              <div>
                <p className="text-slate-300">Daily Budget</p>
                <p className="mt-0.5 font-mono font-semibold text-violet-300 tabular-nums">
                  {profile.dailyHours} hrs/day
                </p>
              </div>
              <div>
                <p className="text-slate-300">Preferred Path</p>
                <p className="mt-0.5 font-medium text-slate-100 truncate">
                  {profile.preferredCareer}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="group lg:col-span-4 rounded-2xl overflow-hidden border border-slate-700/70 bg-slate-950 relative min-h-[180px] shadow-xl shadow-cyan-950/20">
          <img
            src="/src/assets/images/careerx_dna_prism_1796269829594.jpg"
            alt="CareerX Student DNA crystalline telemetry node visual"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#060A16] via-[#060A16]/40 to-transparent"
          />
          <div className="absolute bottom-4 left-4 right-4">
            <p className="text-xs font-medium text-cyan-300">Personalisation Engine</p>
            <p className="text-sm font-display font-semibold text-white mt-0.5">
              Calibrated to your stage, strengths &amp; hours
            </p>
          </div>
        </div>
      </div>

      {apiError && <ErrorAlert message={apiError} />}

      {/* Onboarding / Profile Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitProfile(true);
        }}
        className="glass-surface rounded-2xl p-6 space-y-6"
        noValidate
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="dna-name" className="block text-sm font-medium text-slate-200">
              Full Name <span className="text-cyan-400" aria-hidden="true">*</span>
            </label>
            <input
              ref={nameRef}
              id="dna-name"
              type="text"
              required
              aria-required="true"
              aria-invalid={Boolean(validationErrors.name)}
              aria-describedby={validationErrors.name ? 'dna-name-error' : undefined}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationErrors.name) {
                  setValidationErrors((prev) => ({ ...prev, name: '' }));
                }
              }}
              placeholder="e.g., Ananya Reddy or Aarav Sharma"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-400 focus:border-cyan-400"
            />
            {validationErrors.name && (
              <p id="dna-name-error" role="alert" className="text-xs text-rose-300">
                {validationErrors.name}
              </p>
            )}
          </div>

          {/* Education Level */}
          <div className="space-y-1.5">
            <label htmlFor="dna-edu" className="block text-sm font-medium text-slate-200">
              Education Level <span className="text-cyan-400" aria-hidden="true">*</span>
            </label>
            <select
              id="dna-edu"
              value={educationLevel}
              onChange={(e) => {
                const nextLvl = e.target.value;
                setEducationLevel(nextLvl);
                if (nextLvl.includes('Class 10')) setCurrentYear('Class 10');
                else if (nextLvl.includes('Class 11')) setCurrentYear('Class 11–12');
              }}
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 min-h-[44px] text-sm text-white focus:border-cyan-400"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* School / College and Branch */}
          <div className="space-y-1.5">
            <label htmlFor="dna-college" className="block text-sm font-medium text-slate-200">
              School / College &amp; Stream or Branch{' '}
              <span className="text-cyan-400" aria-hidden="true">*</span>
            </label>
            <input
              ref={collegeRef}
              id="dna-college"
              type="text"
              required
              aria-required="true"
              aria-invalid={Boolean(validationErrors.collegeAndBranch)}
              aria-describedby={validationErrors.collegeAndBranch ? 'dna-college-error' : undefined}
              value={collegeAndBranch}
              onChange={(e) => {
                setCollegeAndBranch(e.target.value);
                if (validationErrors.collegeAndBranch) {
                  setValidationErrors((prev) => ({ ...prev, collegeAndBranch: '' }));
                }
              }}
              placeholder="e.g., Kendriya Vidyalaya — Science & Maths, or NIT — CSE"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-400 focus:border-cyan-400"
            />
            {validationErrors.collegeAndBranch && (
              <p id="dna-college-error" role="alert" className="text-xs text-rose-300">
                {validationErrors.collegeAndBranch}
              </p>
            )}
          </div>

          {/* Current Year / Stage */}
          <div className="space-y-1.5">
            <span id="dna-stage-label" className="block text-sm font-medium text-slate-200">
              Current Stage / Year <span className="text-cyan-400" aria-hidden="true">*</span>
            </span>
            <div
              role="radiogroup"
              aria-labelledby="dna-stage-label"
              className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#070B18] border border-slate-800"
            >
              {YEAR_OPTIONS.map((yr) => {
                const selected = currentYear === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setCurrentYear(yr)}
                    className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Technical Skills & Strengths */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="dna-skills" className="text-sm font-medium text-slate-200">
              Current Skills &amp; Strong Subjects{' '}
              <span className="text-cyan-400" aria-hidden="true">*</span>
            </label>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {technicalSkills.length} selected
            </span>
          </div>

          <div className="flex gap-2">
            <input
              ref={skillsRef}
              id="dna-skills"
              type="text"
              aria-invalid={Boolean(validationErrors.technicalSkills)}
              aria-describedby={validationErrors.technicalSkills ? 'dna-skills-error' : undefined}
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill(skillInput);
                }
              }}
              placeholder="Type a skill or subject (e.g., Mathematics, Python, React) and press Enter"
              className="flex-1 rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-400 focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => addSkill(skillInput)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Skill
            </button>
          </div>

          {technicalSkills.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Selected skills">
              {technicalSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove skill ${skill}`}
                  className="animate-chip-in inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 hover:border-cyan-300/60 active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  <span>{skill}</span>
                  <X className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-300">Quick add:</span>
            {SKILL_SUGGESTIONS.filter((s) => !technicalSkills.includes(s))
              .slice(0, 9)
              .map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => addSkill(suggestion)}
                  className="px-2.5 py-1.5 min-h-[34px] rounded-md border border-slate-800 bg-slate-900/60 text-xs text-slate-300 hover:border-slate-600 hover:text-white transition-colors cursor-pointer"
                >
                  + {suggestion}
                </button>
              ))}
          </div>
          {validationErrors.technicalSkills && (
            <p id="dna-skills-error" role="alert" className="text-xs text-rose-300">
              {validationErrors.technicalSkills}
            </p>
          )}
        </div>

        {/* Interests */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="dna-interests" className="text-sm font-medium text-slate-200">
              Domain Interests <span className="text-cyan-400" aria-hidden="true">*</span>
            </label>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {interests.length} selected
            </span>
          </div>

          <div className="flex gap-2">
            <input
              ref={interestsRef}
              id="dna-interests"
              type="text"
              aria-invalid={Boolean(validationErrors.interests)}
              aria-describedby={validationErrors.interests ? 'dna-interests-error' : undefined}
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest(interestInput);
                }
              }}
              placeholder="Add an interest (e.g., Robotics, Generative AI, Product Design)"
              className="flex-1 rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-400 focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => addInterest(interestInput)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Interest
            </button>
          </div>

          {interests.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Selected interests">
              {interests.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => removeInterest(item)}
                  aria-label={`Remove interest ${item}`}
                  className="animate-chip-in inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-violet-500/15 border border-violet-400/35 text-xs font-medium text-violet-200 hover:bg-violet-500/25 hover:border-violet-300/60 active:scale-95 transition-all duration-150 cursor-pointer"
                >
                  <span>{item}</span>
                  <X className="w-3.5 h-3.5 text-violet-300" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-300">Suggestions:</span>
            {INTEREST_SUGGESTIONS.filter((i) => !interests.includes(i)).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addInterest(suggestion)}
                className="px-2.5 py-1.5 min-h-[34px] rounded-md border border-slate-800 bg-slate-900/60 text-xs text-slate-300 hover:border-slate-600 hover:text-white transition-colors cursor-pointer"
              >
                + {suggestion}
              </button>
            ))}
          </div>
          {validationErrors.interests && (
            <p id="dna-interests-error" role="alert" className="text-xs text-rose-300">
              {validationErrors.interests}
            </p>
          )}
        </div>

        {/* Preferred Career, Career Goals, Daily Time */}
        <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label htmlFor="dna-pref-career" className="block text-sm font-medium text-slate-200">
              Preferred Career Direction
            </label>
            <input
              id="dna-pref-career"
              type="text"
              value={preferredCareer}
              onChange={(e) => setPreferredCareer(e.target.value)}
              placeholder="e.g., AI Systems Engineer, or Undecided — Help me choose"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 min-h-[44px] text-sm text-white placeholder:text-slate-400 focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <span id="dna-hours-label" className="block text-sm font-medium text-slate-200">
              Available Learning Time Per Day{' '}
              <span className="text-cyan-400" aria-hidden="true">*</span>
            </span>
            <div
              role="radiogroup"
              aria-labelledby="dna-hours-label"
              className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-[#070B18] border border-slate-800"
            >
              {DAILY_HOURS_OPTIONS.map((opt) => {
                const selected = dailyHours === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setDailyHours(opt.value)}
                    className={`px-2 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                      selected
                        ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/40'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label.replace(' / day', '')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label htmlFor="dna-goals" className="block text-sm font-medium text-slate-200">
              Career Goals &amp; Next-Step Ambitions{' '}
              <span className="text-cyan-400" aria-hidden="true">*</span>
            </label>
            <textarea
              ref={goalsRef}
              id="dna-goals"
              rows={3}
              required
              aria-required="true"
              aria-invalid={Boolean(validationErrors.careerGoals)}
              aria-describedby={validationErrors.careerGoals ? 'dna-goals-error' : undefined}
              value={careerGoals}
              onChange={(e) => {
                setCareerGoals(e.target.value);
                if (validationErrors.careerGoals) {
                  setValidationErrors((prev) => ({ ...prev, careerGoals: '' }));
                }
              }}
              placeholder="Describe what you want clarity on or achieve next (e.g., choose the right Class 11–12 stream, land a summer internship, build portfolio projects)..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 resize-y"
            />
            {validationErrors.careerGoals && (
              <p id="dna-goals-error" role="alert" className="text-xs text-rose-300">
                {validationErrors.careerGoals}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-300">
            Saving updates your persistent workspace and feeds all AI modules.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {profile && (
              <button
                type="button"
                disabled={isGeneratingCareers}
                onClick={() => void submitProfile(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900/80 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Save Profile Only
              </button>
            )}

            <button
              type="submit"
              disabled={isGeneratingCareers}
              className="group btn-primary-gradient inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isGeneratingCareers ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                  Analysing Student DNA...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  Save &amp; Generate Career Paths
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
