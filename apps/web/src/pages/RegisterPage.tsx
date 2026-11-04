import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { Button, Input, Select, Card, CardContent } from '../components/ui';

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<'WORK_SEEKER' | 'TASK_PROVIDER'>('WORK_SEEKER');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [university, setUniversity] = useState('Stanford University');
  const [password, setPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const navigate = useNavigate();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) return;
    navigate('/dashboard/seeker');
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
          <h2 className="text-xl font-bold text-brand-navy">Create your campus account</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Join the student task marketplace with your university credentials.
          </p>
        </div>

        <Card className="shadow-lg border-surface-border">
          <CardContent className="p-6 sm:p-8 space-y-5">
            {/* Account Role Toggle */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Select Your Primary Intent
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setRole('WORK_SEEKER')}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    role === 'WORK_SEEKER'
                      ? 'bg-white text-brand-blue shadow-xs'
                      : 'text-slate-600 hover:text-brand-navy'
                  }`}
                >
                  Work Seeker (Student)
                </button>
                <button
                  type="button"
                  onClick={() => setRole('TASK_PROVIDER')}
                  className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    role === 'TASK_PROVIDER'
                      ? 'bg-white text-brand-blue shadow-xs'
                      : 'text-slate-600 hover:text-brand-navy'
                  }`}
                >
                  Task Provider (Client)
                </button>
              </div>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="e.g. Alex Rivera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                prefixIcon={<User className="h-4 w-4 text-slate-400" />}
                required
              />

              <Input
                label="Campus Email Address"
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                helperText="Must be an active .edu campus address"
                prefixIcon={<Mail className="h-4 w-4 text-slate-400" />}
                required
              />

              <Select
                label="Affiliated University"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                options={[
                  { value: 'Stanford University', label: 'Stanford University' },
                  { value: 'UC Berkeley', label: 'University of California, Berkeley' },
                  { value: 'MIT', label: 'Massachusetts Institute of Technology' },
                  { value: 'Carnegie Mellon University', label: 'Carnegie Mellon University' },
                  { value: 'UIUC', label: 'University of Illinois Urbana-Champaign' },
                  { value: 'University of Washington', label: 'University of Washington' },
                ]}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                prefixIcon={<Lock className="h-4 w-4 text-slate-400" />}
                required
              />

              <div className="space-y-2 pt-1">
                <label className="flex items-start space-x-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="rounded border-slate-300 text-brand-blue focus:ring-brand-blue mt-0.5"
                    required
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className="text-brand-blue font-semibold hover:underline">
                      Terms of Service
                    </Link>{' '}
                    and acknowledge the{' '}
                    <Link to="/privacy" className="text-brand-blue font-semibold hover:underline">
                      Academic Integrity Policy
                    </Link>
                    .
                  </span>
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={!termsAccepted}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Create Campus Account
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-blue hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};
