import React, { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Radar,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { OPPORTUNITIES_CATALOG } from '../data/opportunities';
import { isOpportunityEligibleForStage, isSafeExternalUrl } from '../lib/careerAnalytics';
import type { ApplicationStatus, OpportunityItem, StudentProfile } from '../types/career';

interface OpportunityRadarModuleProps {
  profile: StudentProfile | null;
  opportunityStatuses: Record<string, ApplicationStatus>;
  onUpdateStatus: (opportunityId: string, status: ApplicationStatus) => void;
  onAskAgentAboutOpportunity: (opp: OpportunityItem) => void;
}

type CategoryFilter = 'All' | 'Hackathon' | 'Internship' | 'Scholarship' | 'Competition';
type SourceFilter = 'All' | 'Verified Portal' | 'Sample Demo' | 'Tracked';

const STATUS_OPTIONS: ApplicationStatus[] = ['None', 'Saved', 'Applied', 'Interviewing'];

export const OpportunityRadarModule: React.FC<OpportunityRadarModuleProps> = ({
  profile,
  opportunityStatuses,
  onUpdateStatus,
  onAskAgentAboutOpportunity,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('All');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const trackingCounts = useMemo(() => {
    const values = Object.values(opportunityStatuses);
    return {
      saved: values.filter((s) => s === 'Saved').length,
      applied: values.filter((s) => s === 'Applied').length,
      interviewing: values.filter((s) => s === 'Interviewing').length,
    };
  }, [opportunityStatuses]);

  const enrichedOpportunities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return OPPORTUNITIES_CATALOG.filter((opp) => {
      const catMatch = categoryFilter === 'All' || opp.category === categoryFilter;
      const currentStatus = opportunityStatuses[opp.id] ?? 'None';
      const srcMatch =
        sourceFilter === 'All'
          ? true
          : sourceFilter === 'Tracked'
            ? currentStatus !== 'None'
            : opp.sourceType === sourceFilter;
      const stageMatch = !eligibleOnly || isOpportunityEligibleForStage(opp, profile);
      const queryMatch =
        !query ||
        opp.title.toLowerCase().includes(query) ||
        opp.organizer.toLowerCase().includes(query) ||
        opp.description.toLowerCase().includes(query) ||
        opp.relevantSkills.some((s) => s.toLowerCase().includes(query));
      return catMatch && srcMatch && stageMatch && queryMatch;
    }).map((opp) => {
      const currentStatus = opportunityStatuses[opp.id] ?? 'None';
      if (!profile) {
        return { ...opp, currentStatus, isYearEligible: true, matchedSkills: [] as string[] };
      }
      const isYearEligible = isOpportunityEligibleForStage(opp, profile);
      const studentSkillsLower = profile.technicalSkills.map((s) => s.toLowerCase());
      const matchedSkills = opp.relevantSkills.filter((req) =>
        studentSkillsLower.some(
          (st) => st.includes(req.toLowerCase()) || req.toLowerCase().includes(st)
        )
      );
      return { ...opp, currentStatus, isYearEligible, matchedSkills };
    });
  }, [categoryFilter, sourceFilter, eligibleOnly, searchQuery, profile, opportunityStatuses]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-cyan-300">
              Module 06 · Opportunity Radar &amp; Application Tracker
            </p>
            <h1 className="font-display text-2xl font-bold text-white">
              Hackathons, Internships, Scholarships &amp; Competitions
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Verified official portals are clearly distinguished from sample demonstration
              listings. Track your Saved, Applied, and Interviewing pipeline directly against your
              Student DNA.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 text-xs">
            <div className="flex items-center gap-2 text-slate-200">
              <ShieldCheck className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <span>Zero fabricated external links</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-slate-300 tabular-nums">
              <BookmarkCheck className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
              <span>
                {trackingCounts.saved} Saved · {trackingCounts.applied} Applied ·{' '}
                {trackingCounts.interviewing} Interviewing
              </span>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label="Filter by opportunity category"
                className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#070B18] border border-slate-800"
              >
                {(
                  ['All', 'Hackathon', 'Internship', 'Scholarship', 'Competition'] as CategoryFilter[]
                ).map((cat) => {
                  const selected = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setCategoryFilter(cat)}
                      className={`relative px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected ? 'text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="opp-category-tab"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          className="absolute inset-0 rounded-lg bg-violet-600 shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tablist"
                aria-label="Filter by source verification"
                className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#070B18] border border-slate-800"
              >
                {(['All', 'Verified Portal', 'Sample Demo', 'Tracked'] as SourceFilter[]).map(
                  (src) => {
                    const selected = sourceFilter === src;
                    return (
                      <button
                        key={src}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSourceFilter(src)}
                        className={`relative px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selected ? 'text-cyan-100' : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="opp-source-tab"
                            aria-hidden="true"
                            transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                            className="absolute inset-0 rounded-lg bg-cyan-500/25 border border-cyan-400/40"
                          />
                        )}
                        <span className="relative z-10">
                          {src === 'All'
                            ? 'All Sources'
                            : src === 'Tracked'
                              ? 'My Applications'
                              : src}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>

              {profile && (
                <button
                  type="button"
                  aria-pressed={eligibleOnly}
                  onClick={() => setEligibleOnly((prev) => !prev)}
                  className={`px-3.5 py-1.5 min-h-[40px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    eligibleOnly
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-200 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {eligibleOnly
                    ? `Eligible for ${profile.currentYear}`
                    : `Filter: ${profile.currentYear} Eligible`}
                </button>
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-4 h-4 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, titles, organizers..."
                aria-label="Search opportunities"
                className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] pl-10 pr-4 py-2 min-h-[42px] text-xs text-white placeholder:text-slate-400 focus:border-cyan-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {enrichedOpportunities.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-2">
          <Radar className="w-7 h-7 text-slate-300 mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-white">No opportunities match your filters</p>
          <p className="text-xs text-slate-300">
            Try clearing your search query, stage filter, or switching back to All Sources.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {enrichedOpportunities.map((opp) => {
            const isVerified = opp.sourceType === 'Verified Portal';
            const isExpanded = expandedId === opp.id;
            const hasSafeUrl = isSafeExternalUrl(opp.applicationUrl);

            return (
              <article
                key={opp.id}
                className={`card-interactive rounded-2xl p-6 flex flex-col justify-between space-y-4 ${
                  opp.currentStatus !== 'None'
                    ? 'glass-surface-elevated ring-1 ring-violet-400/45'
                    : 'glass-surface'
                }`}
              >
                <div className="space-y-3">
                  {/* Unboxed metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium text-violet-300">{opp.category}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-300">{opp.organizer}</span>
                    </div>

                    <span
                      className={`font-medium ${
                        isVerified ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {isVerified ? 'Verified External Portal' : 'Sample Demonstration Data'}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-white">{opp.title}</h2>
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                      {opp.description}
                    </p>
                  </div>

                  {/* Key Eligibility & Timeline */}
                  <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-300 font-medium">Eligibility</p>
                      <p className="mt-0.5 text-slate-200 leading-relaxed">
                        {opp.eligibilitySummary}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-300 font-medium">Timeline / Deadline</p>
                      <p className="mt-0.5 text-slate-200 leading-relaxed">{opp.deadlineLabel}</p>
                    </div>
                    <div>
                      <p className="text-slate-300 font-medium">Format</p>
                      <p className="mt-0.5 text-slate-200">{opp.format}</p>
                    </div>
                    <div>
                      <p className="text-slate-300 font-medium">Outcome / Support</p>
                      <p className="mt-0.5 text-slate-200">{opp.rewardOrStipend}</p>
                    </div>
                  </div>

                  {/* Student DNA Alignment */}
                  {profile && (
                    <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-200">
                        <CheckCircle2
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 ${
                            opp.isYearEligible ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        />
                        {opp.isYearEligible
                          ? `Stage Match (${profile.currentYear})`
                          : `Targeted at ${opp.targetYears.join(', ')}`}
                      </span>
                      <span className="font-mono text-cyan-300 tabular-nums">
                        {opp.matchedSkills.length > 0
                          ? `Matched skills: ${opp.matchedSkills.join(', ')}`
                          : `Focus skills: ${opp.relevantSkills.slice(0, 3).join(', ')}`}
                      </span>
                    </div>
                  )}

                  {/* Application Status Tracker */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <span id={`status-label-${opp.id}`} className="text-xs text-slate-300">
                      Application Status:
                    </span>
                    <div
                      role="radiogroup"
                      aria-labelledby={`status-label-${opp.id}`}
                      className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#070B18] border border-slate-800"
                    >
                      {STATUS_OPTIONS.map((st) => {
                        const selected = opp.currentStatus === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => onUpdateStatus(opp.id, st)}
                            className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              selected
                                ? st === 'Interviewing'
                                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                                  : st === 'Applied'
                                    ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/40'
                                    : st === 'Saved'
                                      ? 'bg-violet-600 text-white'
                                      : 'bg-slate-800 text-slate-100'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {st === 'None' ? 'Not Tracked' : st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Expandable Checklist */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="pt-3 border-t border-slate-800/80 space-y-2"
                    >
                      <p className="text-xs font-semibold text-cyan-300">
                        Application Readiness Checklist
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {opp.checklistSteps.map((step, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="font-mono text-cyan-400 tabular-nums"
                            >
                              {sIdx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onAskAgentAboutOpportunity(opp)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                    Strategy with Agent
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? null : opp.id)}
                      className="px-3 py-2 min-h-[40px] rounded-xl border border-slate-800 text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isExpanded ? 'Hide Checklist' : 'Readiness Checklist'}
                    </button>

                    {isVerified && hasSafeUrl && (
                      <a
                        href={opp.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary-gradient inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-white whitespace-nowrap shrink-0"
                      >
                        Official Portal
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
