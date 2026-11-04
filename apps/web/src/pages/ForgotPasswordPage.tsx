import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Mail, ArrowLeft, CheckCircle2, Shield } from 'lucide-react';
import { Button, Input, Card, CardContent, Alert } from '../components/ui';
import { authService } from '../services/authService';
import { ApiError } from '../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await authService.forgotPassword(email.trim().toLowerCase());
      setSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to send recovery link. Please try again.');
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
          <h2 className="text-xl font-bold text-brand-navy">Reset your password</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Enter your university email address and we'll send you recovery instructions.
          </p>
        </div>

        <Card className="shadow-lg border-surface-border">
          <CardContent className="p-6 sm:p-8 space-y-5">
            {submitted ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-brand-navy">Check your inbox</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    If an account is associated with{' '}
                    <span className="font-semibold text-brand-navy">{email}</span>, a secure
                    password reset link has been dispatched. This single-use link expires in 60
                    minutes.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    In development mode, check your backend server console for the reset URL.
                  </p>
                </div>
                <div className="pt-2">
                  <Link to="/login">
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      leftIcon={<ArrowLeft className="h-4 w-4" />}
                    >
                      Return to Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMessage && (
                  <Alert variant="danger" title="Recovery Error">
                    {errorMessage}
                  </Alert>
                )}

                <Input
                  label="Registered Campus Email"
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  prefixIcon={<Mail className="h-4 w-4 text-slate-400" />}
                  required
                />

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center space-x-1 font-semibold text-slate-700">
                    <Shield className="h-3.5 w-3.5 text-brand-blue" />
                    <span>Anti-Enumeration Protection</span>
                  </div>
                  <p>
                    For student privacy and account safety, we confirm dispatch regardless of
                    whether an email exists in our records.
                  </p>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Send Recovery Link
                </Button>

                <div className="text-center pt-2">
                  <Link
                    to="/login"
                    className="text-xs text-slate-500 hover:text-brand-navy font-semibold inline-flex items-center space-x-1"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    <span>Back to login</span>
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
