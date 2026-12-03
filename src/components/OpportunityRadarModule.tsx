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
import { OPPORTUNITIES_CATALOG } from '../data/opportunities';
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
      const queryMatch =
        !query ||
        opp.title.toLowerCase().includes(query) ||
        opp.organizer.toLowerCase().includes(query) ||
        opp.description.toLowerCase().includes(query) ||
        opp.relevantSkills.some((s) => s.toLowerCase().includes(query));
      return catMatch && srcMatch && queryMatch;
    }).map((opp) => {
      const currentStatus = opportunityStatuses[opp.id] ?? 'None';
      if (!profile) {
        return { ...opp, currentStatus, isYearEligible: true, matchedSkills: [] as string[] };
      }
      const isYearEligible = opp.targetYears.includes(profile.currentYear);
      const studentSkillsLower = profile.technicalSkills.map((s) => s.toLowerCase());
      const matchedSkills = opp.relevantSkills.filter((req) =>
        studentSkillsLower.some(
          (st) => st.includes(req.toLowerCase()) || req.toLowerCase().includes(st)
        )
      );
      return { ...opp, currentStatus, isYearEligible, matchedSkills };
    });
  }, [categoryFilter, sourceFilter, searchQuery, profile, opportunityStatuses]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-cyan-300">
              Module 06 · Opportunity Radar & Application Tracker
            </p>
            <h1 className="font-display text-2xl font-bold text-white">
              Hackathons, Internships, Scholarships & Competitions
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Verified official portals are clearly distinguished from sample demonstration
              listings. Track your Saved, Applied, and Interviewing pipeline directly against your
              Student DNA.
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Zero fabricated external links</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-slate-400 tabular-nums">
              <BookmarkCheck className="w-3.5 h-3.5 text-violet-400" />
              <span>
                {trackingCounts.saved} Saved · {trackingCounts.applied} Applied ·{' '}
                {trackingCounts.interviewing} Interviewing
              </span>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#070B18] border border-slate-800">
              {(
                ['All', 'Hackathon', 'Internship', 'Scholarship', 'Competition'] as CategoryFilter[]
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#070B18] border border-slate-800">
              {(['All', 'Verified Portal', 'Sample Demo', 'Tracked'] as SourceFilter[]).map(
                (src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSourceFilter(src)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sourceFilter === src
                        ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {src === 'All' ? 'All Sources' : src === 'Tracked' ? 'My Applications' : src}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, titles, organizers..."
              aria-label="Search opportunities"
              className="w-full rounded-xl border border-slate-700/80 bg-[#070B18] pl-10 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {enrichedOpportunities.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center space-y-2">
          <Radar className="w-7 h-7 text-slate-500 mx-auto" />
          <p className="text-sm font-medium text-white">No opportunities match your filters</p>
          <p className="text-xs text-slate-400">
            Try clearing your search query or switching back to All Sources.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {enrichedOpportunities.map((opp) => {
            const isVerified = opp.sourceType === 'Verified Portal';
            const isExpanded = expandedId === opp.id;

            return (
              <article
                key={opp.id}
                className={`rounded-2xl p-6 flex flex-col justify-between space-y-4 ${
                  opp.currentStatus !== 'None'
                    ? 'glass-surface-elevated ring-1 ring-violet-400/40'
                    : 'glass-surface'
                }`}
              >
                <div className="space-y-3">
                  {/* Unboxed metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium text-violet-300">{opp.category}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400">{opp.organizer}</span>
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
                      <p className="text-slate-400">Eligibility</p>
                      <p className="mt-0.5 text-slate-200 leading-relaxed">
                        {opp.eligibilitySummary}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Timeline / Deadline</p>
                      <p className="mt-0.5 text-slate-200 leading-relaxed">{opp.deadlineLabel}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Format</p>
                      <p className="mt-0.5 text-slate-200">{opp.format}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Outcome / Support</p>
                      <p className="mt-0.5 text-slate-200">{opp.rewardOrStipend}</p>
                    </div>
                  </div>

                  {/* Student DNA Alignment */}
                  {profile && (
                    <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 ${
                            opp.isYearEligible ? 'text-emerald-400' : 'text-amber-400'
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
                    <span className="text-xs text-slate-400">Application Status:</span>
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B18] border border-slate-800">
                      {STATUS_OPTIONS.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateStatus(opp.id, st)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            opp.currentStatus === st
                              ? st === 'Interviewing'
                                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                                : st === 'Applied'
                                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                                  : st === 'Saved'
                                    ? 'bg-violet-600 text-white'
                                    : 'bg-slate-800 text-slate-200'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          {st === 'None' ? 'Not Tracked' : st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Expandable Checklist */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-800/80 space-y-2">
                      <p className="text-xs font-semibold text-cyan-300">
                        Application Readiness Checklist
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {opp.checklistSteps.map((step, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-2">
                            <span className="font-mono text-cyan-400 tabular-nums">
                              {sIdx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onAskAgentAboutOpportunity(opp)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 bg-slate-900/70 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                    Strategy with Agent
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : opp.id)}
                      className="px-3 py-2 rounded-xl border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isExpanded ? 'Hide Checklist' : 'Readiness Checklist'}
                    </button>

                    {isVerified && opp.applicationUrl && (
                      <a
                        href={opp.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-xs font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0"
                      >
                        Official Portal
                        <ExternalLink className="w-3.5 h-3.5" />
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
