import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes';

describe('AppRoutes Distinct Page Navigation Suite', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: { status: 'healthy' },
            }),
        }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders HomePage on root path /', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByRole('heading', { level: 1, name: /Connect\. Complete\./i })).toBeDefined();
    expect(screen.getByText(/Campus-focused talent verified/i)).toBeDefined();
  });

  it('renders SeekerDashboardPage on /dashboard/seeker', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/dashboard/seeker']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Student Workstation')).toBeDefined();
    expect(screen.getByText('Available Balance')).toBeDefined();
    expect(screen.getByText('Pending Escrow')).toBeDefined();
  });

  it('renders ProviderDashboardPage on /dashboard/provider', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/dashboard/provider']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Provider Workspace')).toBeDefined();
    expect(screen.getByText('Posted Tasks')).toBeDefined();
    expect(screen.getByText('Post a New Task')).toBeDefined();
  });

  it('renders distinct FindTasksPage on /tasks', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/tasks']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Find Tasks Marketplace')).toBeDefined();
    expect(screen.getByPlaceholderText(/Search by keywords/i)).toBeDefined();
    expect(screen.getByText('All Gigs')).toBeDefined();
  });

  it('renders distinct MyApplicationsPage on /seeker/applications', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/seeker/applications']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('My Task Applications')).toBeDefined();
    expect(screen.getByText('All Applications')).toBeDefined();
  });

  it('renders distinct AssignedTasksPage on /seeker/assigned', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/seeker/assigned']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Assigned Work Contracts')).toBeDefined();
    expect(screen.getByText('All Active Contracts')).toBeDefined();
  });

  it('renders distinct SeekerEarningsPage on /seeker/earnings', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/seeker/earnings']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getAllByText('Earnings & Payouts').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: /Request Payout/i })).toBeDefined();
  });

  it('renders distinct PostTaskPage on /tasks/new', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/tasks/new']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Post a Task Opportunity')).toBeDefined();
    expect(screen.getByText('1. Basics & Scope')).toBeDefined();
  });

  it('renders distinct ProviderTasksPage on /provider/tasks', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/provider/tasks']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getAllByText('My Posted Tasks').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('All Tasks (0)')).toBeDefined();
  });

  it('renders distinct ProviderEscrowPage on /provider/escrow', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/provider/escrow']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Escrow & Balance Reservations')).toBeDefined();
    expect(screen.getByText('Total Reserved Funds')).toBeDefined();
  });

  it('renders distinct RoleSwitcherPage on /select-role', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/select-role']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Workspace & Role Switcher')).toBeDefined();
    expect(screen.getByText('Work Seeker Workspace')).toBeDefined();
  });

  it('renders distinct UserProfilePage on /profile/me', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/profile/me']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('My Student Profile')).toBeDefined();
    expect(screen.getByText('Verified Student ID')).toBeDefined();
    expect(screen.getByText('Verified Skills & Tools')).toBeDefined();
  });

  it('renders distinct AdminDashboardPage on /admin', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Platform Governance & Telemetry')).toBeDefined();
    expect(screen.getByText('SuperAdmin Chamber')).toBeDefined();
    expect(screen.getByText('Total Registered Users')).toBeDefined();
  });

  it('renders distinct AdminUsersPage on /admin/users', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/admin/users']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('User Directory & Verification Queue')).toBeDefined();
    expect(screen.getByText('All Roles')).toBeDefined();
  });

  it('renders distinct AdminTasksPage on /admin/tasks', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/admin/tasks']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Task & Content Moderation')).toBeDefined();
    expect(screen.getByText(/Academic Integrity Enforcement Standard/i)).toBeDefined();
  });

  it('renders distinct AdminDisputesPage on /admin/disputes', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/admin/disputes']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Dispute Arbitration Chamber')).toBeDefined();
    expect(screen.getByText('Arbitration Authority')).toBeDefined();
  });

  it('renders distinct LoginPage on /login', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/login']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByRole('heading', { level: 2, name: 'Welcome back' })).toBeDefined();
    expect(screen.getByText('University Email')).toBeDefined();
  });

  it('renders distinct RegisterPage on /register', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/register']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(
      screen.getByRole('heading', { level: 2, name: 'Create your campus account' }),
    ).toBeDefined();
    expect(screen.getByText('Select Your Primary Intent')).toBeDefined();
  });

  it('renders distinct AboutPage on /about', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/about']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('About CampusConnect')).toBeDefined();
    expect(screen.getByText(/Empowering Student Talent/i)).toBeDefined();
  });

  it('renders distinct ContactPage on /contact', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/contact']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Contact Support & Campus Partnerships')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Send Message' })).toBeDefined();
  });

  it('renders distinct HelpCenterPage on /help', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/help']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('CampusConnect Help Center & Knowledge Base')).toBeDefined();
  });

  it('renders distinct PrivacyPolicyPage on /privacy', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/privacy']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getAllByText('Privacy Policy').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Educational Data & FERPA Alignment/i)).toBeDefined();
  });

  it('renders NotFoundPage on unknown route', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/some-unknown-random-route']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText(/404/i)).toBeDefined();
    expect(screen.getByText(/Page Not Found/i)).toBeDefined();
  });
});
