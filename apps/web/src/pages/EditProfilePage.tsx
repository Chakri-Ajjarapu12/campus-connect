import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, UploadCloud, CheckCircle, Plus, X, ShieldCheck, ArrowLeft } from 'lucide-react';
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
} from '../components/ui';

export const EditProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'skills' | 'verification'>('general');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [fullName, setFullName] = useState('Alex Rivera');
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

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      <PageHeader
        title="Edit Profile & Verification"
        description="Update your public profile, customize listed skills, and submit Student ID documents for verification."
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
          Skills & Portfolio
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
          Student ID Verification
        </button>
      </div>

      <form onSubmit={handleSave}>
        {activeTab === 'general' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Personal & Campus Info</CardTitle>
              <CardDescription>
                Information visible to clients and providers hiring student talent.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Campus Email"
                  value="alex.rivera@stanford.edu"
                  disabled
                  helperText="Verified institutional .edu address"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Major / Field of Study"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g. Computer Science, Economics"
                  required
                />
                <Select
                  label="Expected Graduation Year"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  options={[
                    { value: '2025', label: 'Class of 2025' },
                    { value: '2026', label: 'Class of 2026' },
                    { value: '2027', label: 'Class of 2027' },
                    { value: '2028', label: 'Class of 2028' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-brand-navy">
                  About Me / Bio
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full text-xs sm:text-sm rounded-xl border border-surface-border p-3 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-colors text-slate-800"
                  placeholder="Briefly describe your background, work habits, and typical deliverables..."
                />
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
              <CardTitle className="text-base font-bold">Skills & Proficiencies</CardTitle>
              <CardDescription>
                Tag your core technical and creative abilities to appear in relevant search queries.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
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
                <CardTitle className="text-base font-bold">Student Verification Status</CardTitle>
              </div>
              <CardDescription>
                Verification unlocks full marketplace trust and preferential applicant ranking.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-800 space-y-1">
                  <p className="font-bold">Student Identity Verified</p>
                  <p>
                    Your student credentials for Stanford University have been verified by the
                    CampusConnect moderation team.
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
