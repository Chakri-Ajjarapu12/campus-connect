import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Lock, Mail, ArrowRight } from 'lucide-react';
import { Button, Input, Card, CardContent } from '../components/ui';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default redirect to dashboard
    navigate('/dashboard/seeker');
  };

  const handleQuickLogin = (role: 'seeker' | 'provider' | 'admin') => {
    if (role === 'seeker') {
      setEmail('student@stanford.edu');
      setPassword('password123');
      navigate('/dashboard/seeker');
    } else if (role === 'provider') {
      setEmail('faculty@stanford.edu');
      setPassword('password123');
      navigate('/dashboard/provider');
    } else {
      setEmail('admin@campusconnect.internal');
      setPassword('adminpass123');
      navigate('/admin');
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
          <h2 className="text-xl font-bold text-brand-navy">Welcome back</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Sign in to access your student tasks, proposals, and escrow balance.
          </p>
        </div>

        <Card className="shadow-lg border-surface-border">
          <CardContent className="p-6 sm:p-8 space-y-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                label="University Email"
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                prefixIcon={<Mail className="h-4 w-4 text-slate-400" />}
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                prefixIcon={<Lock className="h-4 w-4 text-slate-400" />}
                required
              />

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                  />
                  <span>Remember me</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="font-medium text-brand-blue hover:text-brand-navy transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Sign In
              </Button>
            </form>

            {/* Demo Quick Sign-in helpers */}
            <div className="pt-4 border-t border-surface-border space-y-2">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center">
                Development Quick Logins
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('seeker')}
                  className="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer text-center"
                >
                  Seeker Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('provider')}
                  className="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer text-center"
                >
                  Provider Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin')}
                  className="py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-[11px] font-medium text-rose-700 transition-colors cursor-pointer text-center"
                >
                  Admin Demo
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-500">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-semibold text-brand-blue hover:underline">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
};
