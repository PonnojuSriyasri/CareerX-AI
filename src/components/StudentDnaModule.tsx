import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Plus, Sparkles, X } from 'lucide-react';
import type { StudentProfile } from '../types/career';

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
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent, autoRecommend: boolean) => {
    e.preventDefault();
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
                className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Demo: Class 10
              </button>
              <button
                type="button"
                onClick={() => applyDemoStudent('college')}
                className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Demo: B.Tech
              </button>
            </div>
          </div>

          {profile && (
            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="text-slate-400">Academic Stage</p>
                <p className="mt-0.5 font-medium text-slate-100 truncate">{profile.currentYear}</p>
              </div>
              <div>
                <p className="text-slate-400">Tracked Skills</p>
                <p className="mt-0.5 font-mono font-semibold text-cyan-300 tabular-nums">
                  {profile.technicalSkills.length} Skills
                </p>
              </div>
              <div>
                <p className="text-slate-400">Daily Budget</p>
                <p className="mt-0.5 font-mono font-semibold text-violet-300 tabular-nums">
                  {profile.dailyHours} hrs/day
                </p>
              </div>
              <div>
                <p className="text-slate-400">Preferred Path</p>
                <p className="mt-0.5 font-medium text-slate-100 truncate">
                  {profile.preferredCareer}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 relative min-h-[180px]">
          <img
            src="/src/assets/images/careerx_dna_prism_1796269829594.jpg"
            alt="CareerX Student DNA crystalline telemetry node visual"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060A16] via-[#060A16]/40 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <p className="text-xs font-medium text-cyan-300">Personalisation Engine</p>
            <p className="text-sm font-display font-semibold text-white mt-0.5">
              Calibrated to your stage, strengths & hours
            </p>
          </div>
        </div>
      </div>

      {apiError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
        >
          {apiError}
        </div>
      )}

      {/* Onboarding / Profile Form */}
      <form
        onSubmit={(e) => handleSubmit(e, true)}
        className="glass-surface rounded-2xl p-6 space-y-6"
        noValidate
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="dna-name" className="block text-sm font-medium text-slate-200">
              Full Name <span className="text-cyan-400">*</span>
            </label>
            <input
              id="dna-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ananya Reddy or Aarav Sharma"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {validationErrors.name && (
              <p className="text-xs text-rose-400">{validationErrors.name}</p>
            )}
          </div>

          {/* Education Level */}
          <div className="space-y-1.5">
            <label htmlFor="dna-edu" className="block text-sm font-medium text-slate-200">
              Education Level <span className="text-cyan-400">*</span>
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
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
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
              School / College & Stream or Branch <span className="text-cyan-400">*</span>
            </label>
            <input
              id="dna-college"
              type="text"
              value={collegeAndBranch}
              onChange={(e) => setCollegeAndBranch(e.target.value)}
              placeholder="e.g., Kendriya Vidyalaya — Science & Maths, or NIT — CSE"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {validationErrors.collegeAndBranch && (
              <p className="text-xs text-rose-400">{validationErrors.collegeAndBranch}</p>
            )}
          </div>

          {/* Current Year / Stage */}
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-200">
              Current Stage / Year <span className="text-cyan-400">*</span>
            </span>
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#070B18] border border-slate-800">
              {YEAR_OPTIONS.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setCurrentYear(yr)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentYear === yr
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Technical Skills & Strengths */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="dna-skills" className="text-sm font-medium text-slate-200">
              Current Skills & Strong Subjects <span className="text-cyan-400">*</span>
            </label>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {technicalSkills.length} selected
            </span>
          </div>

          <div className="flex gap-2">
            <input
              id="dna-skills"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill(skillInput);
                }
              }}
              placeholder="Type a skill or subject (e.g., Mathematics, Python, React) and press Enter"
              className="flex-1 rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addSkill(skillInput)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Skill
            </button>
          </div>

          {technicalSkills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {technicalSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 transition-colors cursor-pointer"
                  title="Remove skill"
                >
                  <span>{skill}</span>
                  <X className="w-3.5 h-3.5 text-cyan-300" />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-400">Quick add:</span>
            {SKILL_SUGGESTIONS.filter((s) => !technicalSkills.includes(s))
              .slice(0, 9)
              .map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => addSkill(suggestion)}
                  className="px-2.5 py-1 rounded-md border border-slate-800 bg-slate-900/60 text-xs text-slate-300 hover:border-slate-600 hover:text-white transition-colors cursor-pointer"
                >
                  + {suggestion}
                </button>
              ))}
          </div>
          {validationErrors.technicalSkills && (
            <p className="text-xs text-rose-400">{validationErrors.technicalSkills}</p>
          )}
        </div>

        {/* Interests */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="dna-interests" className="text-sm font-medium text-slate-200">
              Domain Interests <span className="text-cyan-400">*</span>
            </label>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {interests.length} selected
            </span>
          </div>

          <div className="flex gap-2">
            <input
              id="dna-interests"
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest(interestInput);
                }
              }}
              placeholder="Add an interest (e.g., Robotics, Generative AI, Product Design)"
              className="flex-1 rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => addInterest(interestInput)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Interest
            </button>
          </div>

          {interests.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {interests.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => removeInterest(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/15 border border-violet-400/30 text-xs font-medium text-violet-200 hover:bg-violet-500/25 transition-colors cursor-pointer"
                  title="Remove interest"
                >
                  <span>{item}</span>
                  <X className="w-3.5 h-3.5 text-violet-300" />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-400">Suggestions:</span>
            {INTEREST_SUGGESTIONS.filter((i) => !interests.includes(i)).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addInterest(suggestion)}
                className="px-2.5 py-1 rounded-md border border-slate-800 bg-slate-900/60 text-xs text-slate-300 hover:border-slate-600 hover:text-white transition-colors cursor-pointer"
              >
                + {suggestion}
              </button>
            ))}
          </div>
          {validationErrors.interests && (
            <p className="text-xs text-rose-400">{validationErrors.interests}</p>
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
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-200">
              Available Learning Time Per Day <span className="text-cyan-400">*</span>
            </span>
            <div className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-[#070B18] border border-slate-800">
              {DAILY_HOURS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDailyHours(opt.value)}
                  className={`px-2 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    dailyHours === opt.value
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {opt.label.replace(' / day', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label htmlFor="dna-goals" className="block text-sm font-medium text-slate-200">
              Career Goals & Next-Step Ambitions <span className="text-cyan-400">*</span>
            </label>
            <textarea
              id="dna-goals"
              rows={3}
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              placeholder="Describe what you want clarity on or achieve next (e.g., choose the right Class 11–12 stream, land a summer internship, build portfolio projects)..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none resize-y"
            />
            {validationErrors.careerGoals && (
              <p className="text-xs text-rose-400">{validationErrors.careerGoals}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            Saving updates your persistent workspace and feeds all AI modules.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {profile && (
              <button
                type="button"
                disabled={isGeneratingCareers}
                onClick={(e) => handleSubmit(e as unknown as React.FormEvent, false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900/80 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Save Profile Only
              </button>
            )}

            <button
              type="submit"
              disabled={isGeneratingCareers}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isGeneratingCareers ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analysing Student DNA...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Save & Generate Career Paths
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
