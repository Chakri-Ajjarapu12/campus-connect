import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import App from './App';

describe('CampusConnect Web Application Shell', () => {
  beforeEach(() => {
    // Mock fetch for health probe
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

  it('renders the application header and branding', async () => {
    await act(async () => {
      render(<App />);
    });

    const brandTitles = screen.getAllByText('CampusConnect');
    expect(brandTitles.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { level: 1, name: 'CampusConnect' })).toBeDefined();
    expect(screen.getByText('Student Task Marketplace')).toBeDefined();
  });

  it('renders the development environment running message', async () => {
    await act(async () => {
      render(<App />);
    });

    expect(screen.getByText('Development environment is running.')).toBeDefined();
  });

  it('displays the environment initialization status box', async () => {
    await act(async () => {
      render(<App />);
    });

    expect(screen.getByText('Environment Initialization')).toBeDefined();
    expect(screen.getByText('Operational')).toBeDefined();
  });
});
