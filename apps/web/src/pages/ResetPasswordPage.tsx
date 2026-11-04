import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Sparkles, Lock, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button, Input, Card, CardContent, Alert } from '../components/ui';
import { authService } from '../services/authService';
import { ApiError } from '../services/api';

export const ResetPasswordPage: React.FC = () => {
  const { token: paramToken } = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();
  const token = paramToken || searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!token) {
      setErrorMessage(
        'Missing password reset token. Please check your reset link or request a new one.',
      );
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword({
        token,
        password,
        confirmPassword,
      });
      setIsSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to reset password. The link may have expired or is invalid.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-surface-off">
      <div className="w-full max-w-md space-y-6 text-left">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center space-x-2.5">
            <div className="h-10 w-10 rounded-xl bg-brand-royal flex items-center justify-center text-white shadow-md">
              <Sparkles className="h-5 w-5 text-brand-sky" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-brand-navy">CampusConnect</span>
          </Link>
          <h2 className="text-xl font-bold text-brand-navy">Set new password</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Please choose a strong password to protect your account and escrow funds.
          </p>
        </div>

        <Card className="shadow-lg border-surface-border">
          <CardContent className="p-6 sm:p-8 space-y-5">
            {isSuccess ? (
              <div className="space-y-4 text-center py-2" data-testid="reset-success-view">
                <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-brand-navy">Password updated!</h3>
                  <p className="text-xs text-slate-600">
                    Your password has been changed successfully and previous active sessions were
                    invalidated. You can now sign in with your new credentials.
                  </p>
                </div>
                <div className="pt-2">
                  <Link to="/login">
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Proceed to Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReset} className="space-y-4">
                {errorMessage && (
                  <Alert variant="danger" title="Password Reset Error">
                    {errorMessage}
                  </Alert>
                )}

                {!token && (
                  <Alert variant="warning" title="No Token Detected">
                    Please use the link sent to your institutional email, which includes your secure
                    verification token.
                  </Alert>
                )}

                <div className="relative">
                  <Input
                    label="New Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    prefixIcon={<Lock className="h-4 w-4 text-slate-400" />}
                    suffixIcon={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-400 hover:text-slate-600 focus:outline-none"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                    required
                  />
                </div>

                <div className="relative">
                  <Input
                    label="Confirm New Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    prefixIcon={<Lock className="h-4 w-4 text-slate-400" />}
                    suffixIcon={
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="text-slate-400 hover:text-slate-600 focus:outline-none"
                        aria-label={
                          showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                    required
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 space-y-1">
                  <span className="font-semibold text-slate-700">Security Requirements:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    <li className={password.length >= 8 ? 'text-emerald-600 font-semibold' : ''}>
                      At least 8 characters
                    </li>
                    <li
                      className={
                        password && confirmPassword && password === confirmPassword
                          ? 'text-emerald-600 font-semibold'
                          : ''
                      }
                    >
                      Passwords must match
                    </li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isLoading}
                  disabled={isLoading || !token}
                >
                  Update Password
                </Button>

                <div className="text-center pt-2">
                  <Link to="/login" className="text-xs text-brand-blue hover:underline">
                    Back to Sign In
                  </Link>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
