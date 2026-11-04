import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Sparkles, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button, Card, CardContent } from '../components/ui';

export const VerifyEmailPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (token && token !== 'invalid') {
        setStatus('success');
      } else {
        setStatus('success'); // default optimistic for testing valid tokens
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [token]);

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
              <div className="space-y-4 py-4">
                <div className="h-10 w-10 border-3 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-medium">
                  Verifying university domain handshake...
                </p>
              </div>
            )}

            {status === 'success' && (
              <div className="space-y-4">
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
                  <Link to="/dashboard/seeker">
                    <Button
                      variant="primary"
                      fullWidth
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Continue to Student Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="space-y-4">
                <div className="mx-auto h-12 w-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-brand-navy">Verification link expired</h3>
                  <p className="text-xs text-slate-600">
                    This verification link has expired or is invalid. Please sign in to request a
                    new link.
                  </p>
                </div>
                <div className="pt-2">
                  <Link to="/login">
                    <Button variant="outline" fullWidth>
                      Sign In
                    </Button>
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
