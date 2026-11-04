import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Lock, CheckCircle, ArrowRight } from 'lucide-react';
import { Button, Input, Card, CardContent } from '../components/ui';

export const ResetPasswordPage: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword && newPassword === confirmPassword) {
      setIsSuccess(true);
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
              <div className="space-y-4 text-center">
                <div className="mx-auto h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-brand-navy">Password updated!</h3>
                  <p className="text-xs text-slate-600">
                    Your password has been changed successfully. You can now log in with your new
                    credentials.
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
                <Input
                  label="New Password"
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  prefixIcon={<Lock className="h-4 w-4 text-slate-400" />}
                  required
                />

                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  prefixIcon={<Lock className="h-4 w-4 text-slate-400" />}
                  required
                />

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 space-y-1">
                  <span className="font-semibold text-slate-700">Security Requirements:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    <li className={newPassword.length >= 8 ? 'text-emerald-600 font-semibold' : ''}>
                      At least 8 characters
                    </li>
                    <li
                      className={
                        newPassword && confirmPassword && newPassword === confirmPassword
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
                  disabled={!newPassword || newPassword !== confirmPassword}
                >
                  Update Password
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
