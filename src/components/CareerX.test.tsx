import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { OpportunityRadarModule } from './OpportunityRadarModule';
import { ProgressIntelligenceModule } from './ProgressIntelligenceModule';
import { StudentDnaModule } from './StudentDnaModule';
import type { StudentProfile } from '../types/career';

describe('CareerX UI & Accessibility Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('validates Student DNA inputs with accessible errors, radiogroups, and skill chips', async () => {
    const user = userEvent.setup();
    const onSaveProfile = vi.fn().mockResolvedValue(undefined);

    render(
      <StudentDnaModule
        profile={null}
        prefillPreset={null}
        onSaveProfile={onSaveProfile}
        isGeneratingCareers={false}
        apiError={null}
      />
    );

    // Submitting empty form triggers accessible inline errors & focuses first invalid control
    await user.click(screen.getByRole('button', { name: /Save & Generate Career Paths/i }));

    const nameInput = screen.getByLabelText(/Full Name/i);
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();
    expect(nameInput).toHaveFocus();
    expect(onSaveProfile).not.toHaveBeenCalled();

    // Load Class 10 demo preset, toggle daily hours radio, add/remove a custom skill
    await user.click(screen.getByRole('button', { name: /Demo: Class 10/i }));
    expect(nameInput).toHaveValue('Ananya Reddy');

    const hoursRadio = screen.getByRole('radio', { name: '3 hrs' });
    await user.click(hoursRadio);
    expect(hoursRadio).toHaveAttribute('aria-checked', 'true');

    const removePythonBtn = screen.getByRole('button', { name: 'Remove skill Python' });
    await user.click(removePythonBtn);
    expect(screen.queryByRole('button', { name: 'Remove skill Python' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Save & Generate Career Paths/i }));
    expect(onSaveProfile).toHaveBeenCalledTimes(1);
    const submittedProfile = onSaveProfile.mock.calls[0][0] as StudentProfile;
    expect(submittedProfile.name).toBe('Ananya Reddy');
    expect(submittedProfile.dailyHours).toBe(3);
    expect(submittedProfile.technicalSkills).not.toContain('Python');
  });

  it('filters opportunities by stage eligibility and protects against fake demo links', async () => {
    const user = userEvent.setup();
    const onUpdateStatus = vi.fn();
    const onAskAgent = vi.fn();

    const class10Profile: StudentProfile = {
      id: 'dna_c10',
      name: 'Ananya Reddy',
      educationLevel: 'High School (Class 10 / Secondary)',
      collegeAndBranch: 'Narayana High School',
      currentYear: 'Class 10',
      technicalSkills: ['Python', 'HTML & CSS'],
      interests: ['AI'],
      preferredCareer: 'Software',
      careerGoals: 'Build beginner apps and join Class 10 hackathons.',
      dailyHours: 1.5,
      updatedAt: '2026-12-03T00:00:00.000Z',
    };

    render(
      <OpportunityRadarModule
        profile={class10Profile}
        opportunityStatuses={{}}
        onUpdateStatus={onUpdateStatus}
        onAskAgentAboutOpportunity={onAskAgent}
      />
    );

    // Initially GSoC (18+ / college) is visible
    expect(screen.getByText(/Google Summer of Code/i)).toBeInTheDocument();

    // Activate Class 10 stage filter
    await user.click(screen.getByRole('button', { name: /Filter: Class 10 Eligible/i }));
    expect(screen.queryByText(/Google Summer of Code/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Hack Club Global High School Hackathons/i)).toBeInTheDocument();

    // Verify Sample Demo items render no Official Portal link, while Verified Portals do
    await user.click(screen.getByRole('tab', { name: 'Sample Demo' }));
    expect(screen.queryByRole('link', { name: /Official Portal/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Verified Portal' }));
    const portalLinks = screen.getAllByRole('link', { name: /Official Portal/i });
    expect(portalLinks.length).toBeGreaterThan(0);
    for (const link of portalLinks) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
    }
  });

  it('renders Progress Intelligence accessible progressbars and exports Markdown plan', async () => {
    const user = userEvent.setup();
    const onExportPlan = vi.fn();
    const onRefreshInsight = vi.fn().mockResolvedValue(undefined);
    const onNavigateModule = vi.fn();

    render(
      <ProgressIntelligenceModule
        profile={{
          id: 'p1',
          name: 'Aarav Sharma',
          educationLevel: 'Undergraduate (B.Tech / B.E.)',
          collegeAndBranch: 'NIT — CSE',
          currentYear: '3rd Year',
          technicalSkills: ['Python'],
          interests: ['AI'],
          preferredCareer: 'AI Engineer',
          careerGoals: 'Land a software engineering internship.',
          dailyHours: 2,
          updatedAt: '2026-12-03T00:00:00.000Z',
        }}
        selectedCareer={{
          id: 'c1',
          title: 'AI Systems Engineer',
          domain: 'AI',
          fitAlignment: 90,
          summary: 'Summary',
          whyItMatches: 'Matches',
          keyRoles: ['AI Engineer'],
          growthOutlook: 'Strong',
          coreFocusAreas: ['Python'],
        }}
        skillGap={null}
        acquiredSkillIds={[]}
        roadmap={{
          careerTitle: 'AI Systems Engineer',
          dailyHoursTarget: 2,
          overview: 'Starter plan',
          weeks: [{ week: 1, title: 'Foundations', objective: 'Basics', deliverable: 'CLI' }],
          days: [1, 2, 3, 4, 5, 6, 7].map((d) => ({
            day: d,
            week: 1,
            title: `Day ${d}`,
            topic: 'Python',
            durationMinutes: 60,
            learningTask: 'Study',
            practicalAssignment: 'Build',
            recommendedResources: [],
          })),
        }}
        completedDayNumbers={[1, 2, 3]}
        projects={[]}
        completedMilestoneIds={[]}
        interviewEvaluations={{}}
        opportunityStatuses={{}}
        adaptiveInsight={null}
        isLoadingInsight={false}
        insightError={null}
        onRefreshInsight={onRefreshInsight}
        onExportPlan={onExportPlan}
        onNavigateModule={onNavigateModule}
      />
    );

    const week1Bar = screen.getByRole('progressbar', { name: 'Week 1 completion' });
    expect(week1Bar).toHaveAttribute('aria-valuenow', '43');

    await user.click(screen.getByRole('button', { name: /Export Career Plan/i }));
    expect(onExportPlan).toHaveBeenCalledTimes(1);
  });

  it('supports skip link, lazy workspace entry, and Escape key closing mobile drawer', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ workspace: null }),
      })
    );

    render(<App />);

    // Welcome view lazy-loads cleanly
    const startBtn = await screen.findByRole('button', { name: /Build Your Student DNA/i });
    expect(screen.getByRole('link', { name: /Skip to main content/i })).toBeInTheDocument();

    await user.click(startBtn);

    // Now inside workspace shell
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Open navigation/i })).toBeInTheDocument();
    });

    const menuBtn = screen.getByRole('button', { name: /Open navigation/i });
    await user.click(menuBtn);

    const drawer = screen.getByRole('dialog', { name: /Workspace navigation/i });
    expect(drawer).toBeInTheDocument();

    // Press Escape to close drawer and restore focus
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Workspace navigation/i })).not.toBeInTheDocument();
    });
    expect(menuBtn).toHaveFocus();
  });
});
