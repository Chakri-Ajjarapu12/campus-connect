import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './PublicLayout';
import { AppLayout } from './AppLayout';
import { AdminLayout } from './AdminLayout';

describe('Application Shell Layouts Suite', () => {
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

  it('PublicLayout renders header branding, public navigation links, and footer', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<div>Public Home Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(screen.getAllByText('CampusConnect').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Find Tasks').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Sign In').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Public Home Content')).toBeDefined();
    expect(screen.getByTestId('global-footer')).toBeDefined();
    expect(screen.getByText(/All rights reserved/i)).toBeDefined();
  });

  it('PublicLayout toggles mobile menu drawer on mobile hamburger button click', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<div>Test Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
    });

    const menuButton = screen.getByLabelText('Open menu');
    fireEvent.click(menuButton);

    expect(screen.getByLabelText('Close menu')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Register' })).toBeDefined();
  });

  it('AppLayout renders authenticated dashboard shell with sidebar, mode toggle, topbar, and global footer', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/dashboard/seeker']}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/dashboard/seeker" element={<div>Seeker View</div>} />
              <Route path="/dashboard/provider" element={<div>Provider View</div>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Student Workspace')).toBeDefined();
    expect(screen.getByText('My Applications')).toBeDefined();
    expect(screen.getByPlaceholderText('Search tasks, skills, listings...')).toBeDefined();
    expect(screen.getByLabelText('Notifications')).toBeDefined();
    expect(screen.getByText('Seeker View')).toBeDefined();
    expect(screen.getByTestId('global-footer')).toBeDefined();
  });

  it('AppLayout toggles workspace role mode when switcher button is clicked', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/dashboard/seeker']}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/dashboard/seeker" element={<div>Seeker Content</div>} />
              <Route path="/dashboard/provider" element={<div>Provider Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(screen.getByText('Work Seeker')).toBeDefined();
    const switchButtons = screen.getAllByRole('button', { name: /switch/i });
    fireEvent.click(switchButtons[0]!);

    expect(screen.getAllByText('Task Provider').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Provider Workspace')).toBeDefined();
    expect(screen.getByText('Post a Task')).toBeDefined();
  });

  it('AdminLayout renders administrative portal shell, governance navigation, and dark footer', async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<div>Admin Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(screen.getAllByText('Admin Portal').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Platform Governance')).toBeDefined();
    expect(screen.getByText('User Management')).toBeDefined();
    expect(screen.getByText('Task Moderation')).toBeDefined();
    expect(screen.getByText('Reports & Disputes')).toBeDefined();
    expect(screen.getByText('Admin Content')).toBeDefined();
    const footer = screen.getByTestId('global-footer');
    expect(footer).toBeDefined();
    expect(footer.className).toContain('bg-slate-950');
  });
});
