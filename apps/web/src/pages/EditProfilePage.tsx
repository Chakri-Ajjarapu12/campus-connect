import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  UploadCloud,
  CheckCircle,
  Plus,
  X,
  ShieldCheck,
  ArrowLeft,
  Mail,
} from 'lucide-react';
import {
  PageHeader,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Input,
  Select,
  Badge,
  Alert,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export const EditProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'general' | 'skills' | 'verification'>('general');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [fullName, setFullName] = useState(
    user ? `${user.firstName} ${user.lastName}` : 'Alex Rivera',
  );
  const [major, setMajor] = useState('Computer Science');
  const [gradYear, setGradYear] = useState('2025');
  const [bio, setBio] = useState(
    'Junior CS student specializing in full-stack web development and database architecture.',
  );

  const [skills, setSkills] = useState<string[]>([
    'React & TypeScript',
    'Python',
    'PostgreSQL',
    'Tailwind CSS',
    'Data Analysis',
    'Technical Writing',
  ]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(`${user.firstName} ${user.lastName}`);
    }
  }, [user]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkillInput.trim() && !skills.includes(newSkillInput.trim())) {
      setSkills([...skills, newSkillInput.trim()]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  const handleResendEmail = async () => {
    if (!user?.email) return;
    try {
      await authService.resendVerification(user.email);
      setResendStatus('Verification link dispatched to your email address.');
    } catch {
      setResendStatus('Failed to dispatch verification link.');
    }
  };

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      <PageHeader
        title="Edit Profile & Verification"
        description="Update your public profile, customize listed skills, and verify your campus credentials."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'My Profile', to: '/profile/me' },
          { label: 'Edit Profile', current: true },
        ]}
        actions={
          <Link to="/profile/me">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Profile
            </Button>
          </Link>
        }
      />

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center space-x-3 text-sm">
          <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>Your profile information has been saved successfully!</span>
        </div>
      )}

      {/* Profile Section Tabs */}
      <div className="flex border-b border-surface-border space-x-6 text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`pb-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'general'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          General Information
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('skills')}
          className={`pb-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'skills'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Skills & Expertise
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('verification')}
          className={`pb-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'verification'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Security & Verification
        </button>
      </div>

      <form onSubmit={handleSave}>
        {activeTab === 'general' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">General Student Information</CardTitle>
              <CardDescription>
                Basic details that appear on your public marketplace profile and applications.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Display Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Registered Email (Account Identity)"
                  value={user?.email || 'alex.rivera@stanford.edu'}
                  disabled
                  helperText="Primary email is linked to your institutional SSO handshake"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Academic Major"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  options={[
                    { value: 'Computer Science', label: 'Computer Science' },
                    { value: 'Economics & Finance', label: 'Economics & Finance' },
                    { value: 'Graphic Design', label: 'Graphic Design & Fine Arts' },
                    { value: 'Electrical Engineering', label: 'Electrical Engineering' },
                    { value: 'Biology & Pre-Med', label: 'Biology & Pre-Med' },
                    { value: 'Business Administration', label: 'Business Administration' },
                  ]}
                />
                <Select
                  label="Expected Graduation Year"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  options={[
                    { value: '2024', label: 'Class of 2024' },
                    { value: '2025', label: 'Class of 2025' },
                    { value: '2026', label: 'Class of 2026' },
                    { value: '2027', label: 'Class of 2027' },
                    { value: 'Graduate Student', label: 'Master / PhD Student' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Marketplace Bio
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-surface-border p-3 text-xs text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  placeholder="Summarize your academic strengths, experience, and what types of campus gigs you excel at..."
                />
                <p className="text-[11px] text-slate-400">Brief summary visible to task posters.</p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-3 bg-slate-50/50">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        )}

        {activeTab === 'skills' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Skills, Tools & Technologies</CardTitle>
              <CardDescription>
                Tag technical skills and proficiencies so providers can discover you easily.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-medium border border-slate-200"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2 max-w-md">
                <Input
                  placeholder="Add a new skill (e.g. Node.js, Video Editing)..."
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddSkill}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Add
                </Button>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-3 bg-slate-50/50">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<Save className="h-4 w-4" />}
              >
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        )}

        {activeTab === 'verification' && (
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <CardTitle className="text-base font-bold">
                  Authentication & Account Security
                </CardTitle>
              </div>
              <CardDescription>
                Manage your credentials, institutional verification, and role permissions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {resendStatus && (
                <Alert variant="info" title="Verification Update">
                  {resendStatus}
                </Alert>
              )}

              {/* Email Verification Box */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start space-x-3">
                  <div
                    className={`p-2 rounded-lg ${user?.isEmailVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}
                  >
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-800">
                        Campus Email Verification
                      </span>
                      {user?.isEmailVerified ? (
                        <Badge variant="success" size="sm">
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="warning" size="sm">
                          Unverified
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {user?.isEmailVerified
                        ? `Institutional address ${user.email} is active and verified.`
                        : `Pending email verification for ${user?.email || 'your account'}. Please check your inbox.`}
                    </p>
                  </div>
                </div>

                {!user?.isEmailVerified && (
                  <Button type="button" variant="outline" size="sm" onClick={handleResendEmail}>
                    Resend Email
                  </Button>
                )}
              </div>

              {/* Student ID Verification */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold">Student Status & Platform Role</span>
                    <Badge variant="primary" size="sm">
                      {user?.activeRole || 'WORK_SEEKER'}
                    </Badge>
                  </div>
                  <p>
                    University:{' '}
                    <span className="font-semibold">
                      {user?.universityName || 'Stanford University'}
                    </span>
                  </p>
                  <p className="text-slate-500">
                    Account Status:{' '}
                    <span className="font-semibold text-emerald-700">
                      {user?.status || 'ACTIVE'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="border-2 border-dashed border-surface-border rounded-xl p-8 text-center space-y-3">
                <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-brand-navy">
                    Upload Updated Student ID Card or Enrollment Letter
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Accepts PNG, JPG, or PDF up to 10MB.
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm">
                  Select Document
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  );
};
