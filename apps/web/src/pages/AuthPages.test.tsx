import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { RegisterPage } from './RegisterPage';
import { LoginPage } from './LoginPage';
import { ForgotPasswordPage } from './ForgotPasswordPage';
import { ResetPasswordPage } from './ResetPasswordPage';
import { VerifyEmailPage } from './VerifyEmailPage';
import { AuthProvider } from '../context/AuthContext';
import { authService } from '../services/authService';
import { UserRole } from '@campusconnect/shared';

describe('Frontend Authentication Pages Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('RegisterPage Component', () => {
    it('renders all required registration inputs and terms acceptance', () => {
      render(
        <MemoryRouter>
          <AuthProvider skipAutoRefresh={true}>
            <RegisterPage />
          </AuthProvider>
        </MemoryRouter>,
      );

      expect(screen.getByPlaceholderText('e.g. Alex')).toBeDefined();
      expect(screen.getByPlaceholderText('e.g. Rivera')).toBeDefined();
      expect(screen.getByPlaceholderText('you@university.edu')).toBeDefined();
      expect(screen.getByPlaceholderText('Minimum 8 characters')).toBeDefined();
      expect(screen.getByPlaceholderText('Re-enter password')).toBeDefined();
      expect(screen.getByText(/Terms of Service/i)).toBeDefined();
      expect(screen.getByRole('button', { name: /Create Campus Account/i })).toBeDefined();
    });

    it('rejects registration when passwords do not match', async () => {
      render(
        <MemoryRouter>
          <AuthProvider skipAutoRefresh={true}>
            <RegisterPage />
          </AuthProvider>
        </MemoryRouter>,
      );

      fireEvent.change(screen.getByPlaceholderText('e.g. Alex'), { target: { value: 'Jordan' } });
      fireEvent.change(screen.getByPlaceholderText('e.g. Rivera'), { target: { value: 'Lee' } });
      fireEvent.change(screen.getByPlaceholderText('you@university.edu'), {
        target: { value: 'jordan@stanford.edu' },
      });
      fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
        target: { value: 'Password123!' },
      });
      fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
        target: { value: 'Mismatch999!' },
      });

      const termsCheckbox = screen.getByRole('checkbox');
      fireEvent.click(termsCheckbox);

      fireEvent.click(screen.getByRole('button', { name: /Create Campus Account/i }));

      await waitFor(() => {
        expect(screen.getByText('Passwords do not match.')).toBeDefined();
      });
    });

    it('successfully calls register service and renders success confirmation', async () => {
      vi.spyOn(authService, 'register').mockResolvedValueOnce({
        accessToken: 'mock-access-token',
        user: {
          id: 'new-user-123',
          email: 'jordan@stanford.edu',
          firstName: 'Jordan',
          lastName: 'Lee',
          roles: [UserRole.WORK_SEEKER],
          activeRole: UserRole.WORK_SEEKER,
          isEmailVerified: false,
          isStudentVerified: false,
          status: 'ACTIVE',
        },
      });

      render(
        <MemoryRouter>
          <AuthProvider skipAutoRefresh={true}>
            <RegisterPage />
          </AuthProvider>
        </MemoryRouter>,
      );

      fireEvent.change(screen.getByPlaceholderText('e.g. Alex'), { target: { value: 'Jordan' } });
      fireEvent.change(screen.getByPlaceholderText('e.g. Rivera'), { target: { value: 'Lee' } });
      fireEvent.change(screen.getByPlaceholderText('you@university.edu'), {
        target: { value: 'jordan@stanford.edu' },
      });
      fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
        target: { value: 'Password123!' },
      });
      fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
        target: { value: 'Password123!' },
      });

      const termsCheckbox = screen.getByRole('checkbox');
      fireEvent.click(termsCheckbox);

      fireEvent.click(screen.getByRole('button', { name: /Create Campus Account/i }));

      await waitFor(() => {
        expect(screen.getByTestId('register-success-view')).toBeDefined();
        expect(screen.getByText('Account Registered!')).toBeDefined();
      });
    });
  });

  describe('LoginPage Component', () => {
    it('renders clean authentication inputs without hardcoded credentials or demo passwords', () => {
      render(
        <MemoryRouter>
          <AuthProvider skipAutoRefresh={true}>
            <LoginPage />
          </AuthProvider>
        </MemoryRouter>,
      );

      expect(screen.getByPlaceholderText('you@university.edu')).toBeDefined();
      expect(screen.getByPlaceholderText('••••••••••••')).toBeDefined();
      expect(screen.getByRole('button', { name: /Sign In/i })).toBeDefined();

      // Security check: ensure no hardcoded demo accounts or passwords are exposed in the DOM
      expect(screen.queryByText('Seeker Demo')).toBeNull();
      expect(screen.queryByText('Provider Demo')).toBeNull();
      expect(screen.queryByText('Admin Demo')).toBeNull();
      expect(screen.queryByText(/Development Credentials/i)).toBeNull();
    });

    it('handles user input and toggles password visibility', () => {
      render(
        <MemoryRouter>
          <AuthProvider skipAutoRefresh={true}>
            <LoginPage />
          </AuthProvider>
        </MemoryRouter>,
      );

      const emailInput = screen.getByPlaceholderText('you@university.edu') as HTMLInputElement;
      const passwordInput = screen.getByPlaceholderText('••••••••••••') as HTMLInputElement;

      fireEvent.change(emailInput, { target: { value: 'student@stanford.edu' } });
      fireEvent.change(passwordInput, { target: { value: 'UserSecretPass123!' } });

      expect(emailInput.value).toBe('student@stanford.edu');
      expect(passwordInput.value).toBe('UserSecretPass123!');
      expect(passwordInput.type).toBe('password');

      const toggleButton = screen.getByRole('button', { name: /Show password/i });
      fireEvent.click(toggleButton);
      expect(passwordInput.type).toBe('text');
    });

    it('displays error alert on invalid credentials', async () => {
      vi.spyOn(authService, 'login').mockRejectedValueOnce(
        new Error('Invalid email or password combination'),
      );

      render(
        <MemoryRouter>
          <AuthProvider skipAutoRefresh={true}>
            <LoginPage />
          </AuthProvider>
        </MemoryRouter>,
      );

      fireEvent.change(screen.getByPlaceholderText('you@university.edu'), {
        target: { value: 'wrong@stanford.edu' },
      });
      fireEvent.change(screen.getByPlaceholderText('••••••••••••'), {
        target: { value: 'wrongpass123' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

      await waitFor(() => {
        expect(screen.getByText('Invalid email or password combination')).toBeDefined();
      });
    });
  });

  describe('ForgotPasswordPage Component', () => {
    it('renders email input and anti-enumeration protection description', () => {
      render(
        <MemoryRouter>
          <ForgotPasswordPage />
        </MemoryRouter>,
      );

      expect(screen.getByPlaceholderText('you@university.edu')).toBeDefined();
      expect(screen.getByText('Anti-Enumeration Protection')).toBeDefined();
    });

    it('submits email and renders generic confirmation notice', async () => {
      vi.spyOn(authService, 'forgotPassword').mockResolvedValueOnce({
        message: 'Password reset link sent',
      });

      render(
        <MemoryRouter>
          <ForgotPasswordPage />
        </MemoryRouter>,
      );

      fireEvent.change(screen.getByPlaceholderText('you@university.edu'), {
        target: { value: 'test@stanford.edu' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Send Recovery Link/i }));

      await waitFor(() => {
        expect(screen.getByText('Check your inbox')).toBeDefined();
        expect(screen.getByText(/If an account is associated with/i)).toBeDefined();
      });
    });
  });

  describe('ResetPasswordPage Component', () => {
    it('validates password match and length before submission', async () => {
      render(
        <MemoryRouter initialEntries={['/reset-password?token=valid-token-123']}>
          <ResetPasswordPage />
        </MemoryRouter>,
      );

      fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
        target: { value: 'short' },
      });
      fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
        target: { value: 'short' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Update Password/i }));

      await waitFor(() => {
        expect(screen.getByText('Password must be at least 8 characters long.')).toBeDefined();
      });
    });

    it('submits reset request and displays success view', async () => {
      vi.spyOn(authService, 'resetPassword').mockResolvedValueOnce({
        message: 'Password reset successfully',
      });

      render(
        <MemoryRouter initialEntries={['/reset-password?token=valid-token-123']}>
          <ResetPasswordPage />
        </MemoryRouter>,
      );

      fireEvent.change(screen.getByPlaceholderText('Minimum 8 characters'), {
        target: { value: 'NewSecurePassword123!' },
      });
      fireEvent.change(screen.getByPlaceholderText('Re-enter password'), {
        target: { value: 'NewSecurePassword123!' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Update Password/i }));

      await waitFor(() => {
        expect(screen.getByTestId('reset-success-view')).toBeDefined();
        expect(screen.getByText('Password updated!')).toBeDefined();
      });
    });
  });

  describe('VerifyEmailPage Component', () => {
    it('automatically attempts token verification on mount and shows success state', async () => {
      vi.spyOn(authService, 'verifyEmail').mockResolvedValueOnce({
        message: 'Email verified successfully',
        isEmailVerified: true,
      });

      render(
        <MemoryRouter initialEntries={['/verify-email/test-token-777']}>
          <Routes>
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByTestId('verification-success')).toBeDefined();
        expect(screen.getByText('Email Verified Successfully')).toBeDefined();
      });
    });

    it('shows error state and resend email form when verification token fails', async () => {
      vi.spyOn(authService, 'verifyEmail').mockRejectedValueOnce(
        new Error('Verification token expired'),
      );

      render(
        <MemoryRouter initialEntries={['/verify-email/expired-token']}>
          <Routes>
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByTestId('verification-error')).toBeDefined();
        expect(screen.getByPlaceholderText('you@university.edu')).toBeDefined();
      });
    });
  });
});
