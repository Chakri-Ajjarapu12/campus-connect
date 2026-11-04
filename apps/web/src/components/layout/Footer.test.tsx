import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Footer } from './Footer';

describe('Global Footer Component Suite', () => {
  it('renders brand info, platform links, legal links, and copyright in light variant', () => {
    render(
      <MemoryRouter>
        <Footer variant="light" />
      </MemoryRouter>,
    );

    const footer = screen.getByTestId('global-footer');
    expect(footer).toBeDefined();
    expect(footer.className).toContain('bg-white');

    expect(screen.getByText('CampusConnect')).toBeDefined();
    expect(screen.getByText('Connecting students with flexible opportunities.')).toBeDefined();

    // Platform Navigation Links
    expect(screen.getByRole('link', { name: 'Home' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Find Tasks' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'About' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Help Center' })).toBeDefined();

    // Legal Links
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Terms of Service' })).toBeDefined();
    expect(screen.getByRole('link', { name: 'Cookie Policy' })).toBeDefined();

    // Copyright
    expect(screen.getByText(/CampusConnect\. All rights reserved\./i)).toBeDefined();
  });

  it('renders dark styling variant for administrative views', () => {
    render(
      <MemoryRouter>
        <Footer variant="dark" />
      </MemoryRouter>,
    );

    const footer = screen.getByTestId('global-footer');
    expect(footer.className).toContain('bg-slate-950');
    expect(footer.className).toContain('text-slate-100');
  });
});
