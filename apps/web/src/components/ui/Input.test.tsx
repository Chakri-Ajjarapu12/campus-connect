import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from './Input';

describe('Input Component', () => {
  it('renders input with label and placeholder', () => {
    render(<Input label="Username" placeholder="Enter username" />);
    expect(screen.getByLabelText(/username/i)).toBeDefined();
    expect(screen.getByPlaceholderText('Enter username')).toBeDefined();
  });

  it('displays required indicator when required prop is true', () => {
    render(<Input label="Email Address" required />);
    expect(screen.getByText('*')).toBeDefined();
  });

  it('renders error message with alert role and aria-invalid', () => {
    render(<Input label="Password" error="Password is required" />);
    const input = screen.getByLabelText(/password/i);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    const errorMessage = screen.getByRole('alert');
    expect(errorMessage.textContent).toBe('Password is required');
  });

  it('renders helper text when no error is present', () => {
    render(<Input label="Bio" helperText="Maximum 200 characters" />);
    expect(screen.getByText('Maximum 200 characters')).toBeDefined();
  });

  it('disables the input when disabled prop is passed', () => {
    render(<Input label="Locked" disabled />);
    const input = screen.getByLabelText(/locked/i);
    expect(input).toHaveProperty('disabled', true);
  });
});
