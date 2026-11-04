import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import App from './App';

describe('CampusConnect Web Application Shell', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              success: true,
              data: {
                status: 'healthy',
                application: 'CampusConnect API',
                environment: 'test',
                timestamp: new Date().toISOString(),
                uptimeSeconds: 10,
              },
            }),
        }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the application branding and navigation header', async () => {
    await act(async () => {
      render(<App />);
    });

    const brandTitles = screen.getAllByText('CampusConnect');
    expect(brandTitles.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Student Marketplace')).toBeDefined();
    expect(screen.getAllByText('Find Tasks').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Sign In').length).toBeGreaterThanOrEqual(1);
  });

  it('renders the hero title and design system action buttons', async () => {
    await act(async () => {
      render(<App />);
    });

    expect(screen.getByRole('heading', { level: 1, name: /Connect\. Complete\./i })).toBeDefined();
    expect(screen.getAllByText('Browse Marketplace').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('View Dashboard Shell Demo')).toBeDefined();
  });

  it('renders the core feature cards and operational status footer', async () => {
    await act(async () => {
      render(<App />);
    });

    expect(screen.getByText('Verified Student Seekers')).toBeDefined();
    expect(screen.getByText('Guaranteed Balance Reservations')).toBeDefined();
    expect(
      screen.getByText(/Frontend Architecture, Design System Tokens & 28-Screen Routing active/i),
    ).toBeDefined();
  });
});
