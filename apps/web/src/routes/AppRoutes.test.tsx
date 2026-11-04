import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes';

describe('AppRoutes Route Matching Suite', () => {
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

  it('renders PlaceholderPage with correct screenId for future screens (e.g., /tasks)', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/tasks']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('SCREEN-11')).toBeDefined();
    expect(screen.getByText('Find Tasks Marketplace')).toBeDefined();
  });

  it('renders Admin Dashboard placeholder on /admin', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('SCREEN-25')).toBeDefined();
    expect(screen.getByText('Admin Portal')).toBeDefined();
    expect(screen.getByText('Platform Governance & Telemetry')).toBeDefined();
  });

  it('renders NotFoundPage on unknown route', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/some-unknown-random-route']}>
          <AppRoutes />
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('404 — Page Not Found')).toBeDefined();
  });
});
