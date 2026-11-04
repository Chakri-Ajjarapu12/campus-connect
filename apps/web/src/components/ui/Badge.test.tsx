import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge Component', () => {
  it('renders badge text content', () => {
    render(<Badge>Verified</Badge>);
    expect(screen.getByText('Verified')).toBeDefined();
  });

  it('renders different status variants', () => {
    const { rerender } = render(<Badge variant="success">Completed</Badge>);
    expect(screen.getByText('Completed').parentElement?.className).toContain(
      'bg-status-success-bg',
    );

    rerender(<Badge variant="danger">Rejected</Badge>);
    expect(screen.getByText('Rejected').parentElement?.className).toContain('bg-status-danger-bg');

    rerender(<Badge variant="warning">In Review</Badge>);
    expect(screen.getByText('In Review').parentElement?.className).toContain(
      'bg-status-warning-bg',
    );

    rerender(<Badge variant="brand">Student</Badge>);
    expect(screen.getByText('Student').parentElement?.className).toContain('bg-brand-ice');
  });

  it('renders dot indicator when dot prop is passed', () => {
    const { container } = render(
      <Badge dot variant="success">
        Active
      </Badge>,
    );
    const dot = container.querySelector('.rounded-full.shrink-0');
    expect(dot).toBeDefined();
  });
});
