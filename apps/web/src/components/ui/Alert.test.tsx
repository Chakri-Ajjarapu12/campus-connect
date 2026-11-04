import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Alert } from './Alert';

describe('Alert Component', () => {
  it('renders title and message content', () => {
    render(<Alert title="Important Notice">Verification required before applying.</Alert>);

    expect(screen.getByText('Important Notice')).toBeDefined();
    expect(screen.getByText('Verification required before applying.')).toBeDefined();
  });

  it('renders different status variants with accessible roles', () => {
    const { rerender } = render(<Alert variant="danger">Error occurred</Alert>);
    expect(screen.getByRole('alert')).toBeDefined();

    rerender(<Alert variant="success">Operation succeeded</Alert>);
    expect(screen.getByRole('status')).toBeDefined();
  });

  it('renders dismiss button and triggers onClose callback', () => {
    const handleClose = vi.fn();
    render(
      <Alert onClose={handleClose} variant="info">
        Dismissible message
      </Alert>,
    );

    const closeBtn = screen.getByLabelText('Dismiss alert');
    expect(closeBtn).toBeDefined();
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
