import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Lock, Mail, User, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { UserRole } from '@campusconnect/shared';
import { Button, Input, Select, Card, CardContent, Alert } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<UserRole.WORK_SEEKER | UserRole.TASK_PROVIDER>(
    UserRole.WORK_SEEKER,
  );
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [universityName, setUniversityName] = useState('Stanford University');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ email: string; name: string } | null>(null);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!termsAccepted) {
      setErrorMessage('You must accept the terms and conditions to register.');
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
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        universityName,
        role,
        termsAccepted: true,
      });

      setSuccessInfo({
        email: email.trim().toLowerCase(),
        name: `${firstName} ${lastName}`,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to create account. Please check your information and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-surface-off">
      <div className="w-full max-w-lg space-y-6 text-left">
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
            {successInfo ? (
              <div className="space-y-4 text-center py-2" data-testid="register-success-view">
                <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-xs">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-brand-navy">Account Registered!</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Welcome to CampusConnect,{' '}
                    <span className="font-semibold">{successInfo.name}</span>. A verification link
                    has been sent to{' '}
                    <span className="font-semibold text-brand-blue">{successInfo.email}</span>.
                  </p>
                  <p className="text-xs text-slate-500">
                    Please check your institutional inbox to verify your email address.
                  </p>
                </div>
                <div className="pt-3 flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    fullWidth
                    onClick={() => navigate('/login')}
                  >
                    Go to Sign In
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={() => navigate('/dashboard')}
                  >
                    Enter Workspace
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {errorMessage && (
                  <Alert variant="danger" title="Registration Error">
                    {errorMessage}
                  </Alert>
                )}

                {/* Account Role Toggle */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Select Your Primary Intent
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setRole(UserRole.WORK_SEEKER)}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        role === UserRole.WORK_SEEKER
                          ? 'bg-white text-brand-blue shadow-xs'
                          : 'text-slate-600 hover:text-brand-navy'
                      }`}
                    >
                      Work Seeker (Student)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole(UserRole.TASK_PROVIDER)}
                      className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        role === UserRole.TASK_PROVIDER
                          ? 'bg-white text-brand-blue shadow-xs'
                          : 'text-slate-600 hover:text-brand-navy'
                      }`}
                    >
                      Task Provider (Client)
                    </button>
                  </div>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="First Name"
                      placeholder="e.g. Alex"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      prefixIcon={<User className="h-4 w-4 text-slate-400" />}
                      required
                    />
                    <Input
                      label="Last Name"
                      placeholder="e.g. Rivera"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      prefixIcon={<User className="h-4 w-4 text-slate-400" />}
                      required
                    />
                  </div>

                  <Input
                    label="Campus Email Address"
                    type="email"
                    placeholder="you@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    helperText="Institutional or university email address"
                    prefixIcon={<Mail className="h-4 w-4 text-slate-400" />}
                    required
                  />

                  <Select
                    label="Affiliated University"
                    value={universityName}
                    onChange={(e) => setUniversityName(e.target.value)}
                    options={[
                      { value: 'Stanford University', label: 'Stanford University' },
                      { value: 'UC Berkeley', label: 'University of California, Berkeley' },
                      { value: 'MIT', label: 'Massachusetts Institute of Technology' },
                      { value: 'Carnegie Mellon University', label: 'Carnegie Mellon University' },
                      { value: 'UIUC', label: 'University of Illinois Urbana-Champaign' },
                      { value: 'University of Washington', label: 'University of Washington' },
                      { value: 'Other / Regional Campus', label: 'Other Accredited Campus' },
                    ]}
                  />

                  <div className="relative">
                    <Input
                      label="Password"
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
                      label="Confirm Password"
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
                        <Link
                          to="/privacy"
                          className="text-brand-blue font-semibold hover:underline"
                        >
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
                    isLoading={isLoading}
                    disabled={!termsAccepted || isLoading}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Create Campus Account
                  </Button>
                </form>
              </>
            )}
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
