import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Sparkles, AlertCircle, ArrowRight, ShieldCheck, Mail, CheckCircle2 } from 'lucide-react';
import { Button, Card, CardContent, Input } from '../components/ui';
import { authService } from '../services/authService';
import { ApiError } from '../services/api';

export const VerifyEmailPage: React.FC = () => {
  const { token: paramToken } = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();
  const token = paramToken || searchParams.get('token') || '';

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [resendEmail, setResendEmail] = useState<string>('');
  const [resendSent, setResendSent] = useState<boolean>(false);
  const [isResending, setIsResending] = useState<boolean>(false);

  useEffect(() => {
    let isSubscribed = true;

    async function verify() {
      if (!token) {
        if (isSubscribed) {
          setStatus('error');
          setErrorMessage('No verification token provided.');
        }
        return;
      }

      try {
        await authService.verifyEmail(token);
        if (isSubscribed) {
          setStatus('success');
        }
      } catch (err) {
        if (isSubscribed) {
          setStatus('error');
          if (err instanceof ApiError) {
            setErrorMessage(err.message);
          } else if (err instanceof Error) {
            setErrorMessage(err.message);
          } else {
            setErrorMessage('This verification link is invalid or has expired.');
          }
        }
      }
    }

    verify();

    return () => {
      isSubscribed = false;
    };
  }, [token]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail) return;

    setIsResending(true);
    try {
      await authService.resendVerification(resendEmail.trim().toLowerCase());
      setResendSent(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to resend verification email.');
      }
    } finally {
      setIsResending(false);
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
          <h2 className="text-xl font-bold text-brand-navy">Campus Email Verification</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Validating institutional cryptographic enrollment token.
          </p>
        </div>

        <Card className="shadow-lg border-surface-border">
          <CardContent className="p-6 sm:p-8 space-y-6 text-center">
            {status === 'verifying' && (
              <div className="space-y-4 py-4" data-testid="verification-loading">
                <div className="h-10 w-10 border-3 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-medium">
                  Verifying university domain handshake...
                </p>
              </div>
            )}

            {status === 'success' && (
              <div className="space-y-4" data-testid="verification-success">
                <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-xs">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-brand-navy">Email Verified Successfully</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your institutional .edu address has been validated. You now have full access to
                    apply for gigs, post tasks, and participate in double-entry escrow.
                  </p>
                </div>
                <div className="pt-3">
                  <Link to="/login">
                    <Button
                      variant="primary"
                      fullWidth
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Sign In to Your Account
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="space-y-5 text-left" data-testid="verification-error">
                <div className="text-center space-y-3">
                  <div className="mx-auto h-12 w-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-brand-navy">
                    Verification link expired or invalid
                  </h3>
                  <p className="text-xs text-slate-600">
                    {errorMessage ||
                      'This verification link is invalid or has expired. You can request a fresh link below.'}
                  </p>
                </div>

                {resendSent ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto" />
                    <p className="text-xs font-semibold text-emerald-900">New Link Dispatched</p>
                    <p className="text-xs text-emerald-700">
                      If an account exists for {resendEmail}, a fresh verification link was sent.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleResend}
                    className="space-y-3 pt-2 border-t border-slate-100"
                  >
                    <Input
                      label="Resend Verification Link"
                      type="email"
                      placeholder="you@university.edu"
                      value={resendEmail}
                      onChange={(e) => setResendEmail(e.target.value)}
                      prefixIcon={<Mail className="h-4 w-4 text-slate-400" />}
                      required
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      fullWidth
                      isLoading={isResending}
                      disabled={isResending || !resendEmail}
                    >
                      Send New Verification Link
                    </Button>
                  </form>
                )}

                <div className="pt-2 text-center">
                  <Link to="/login" className="text-xs font-medium text-brand-blue hover:underline">
                    Return to Sign In
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
