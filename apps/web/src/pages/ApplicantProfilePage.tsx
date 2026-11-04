import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Star, ShieldCheck, ArrowLeft, ExternalLink } from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Avatar,
} from '../components/ui';

export const ApplicantProfilePage: React.FC = () => {
  const [status, setStatus] = useState<'PENDING' | 'SHORTLISTED' | 'ACCEPTED'>('PENDING');

  const applicant = {
    name: 'Maya Patel',
    email: 'maya.patel@stanford.edu',
    university: 'Stanford University',
    department: 'Electrical Engineering & CS, Junior',
    verifiedStudent: true,
    rating: 4.9,
    reviewCount: 14,
    completedTasks: 11,
    onTimeRate: '100%',
    proposedRate: 150.0,
    deliveryDays: 4,
    pitch:
      'I have 2 years of experience with Python data pipelines, automated scraping, and Pandas data normalization. I recently built a research crawler for the Bio-X laboratory that collected over 50,000 journal abstracts. I can deliver thoroughly commented code with a clean README and unit tests within 4 days.',
    skills: ['Python', 'Data Scraping', 'BeautifulSoup', 'Pandas', 'PostgreSQL', 'Git'],
    links: [
      { label: 'GitHub Profile', url: 'https://github.com' },
      { label: 'Sample Crawler Repo', url: 'https://github.com' },
    ],
  };

  return (
    <div className="space-y-6 text-left max-w-5xl mx-auto">
      <PageHeader
        title="Applicant Profile Dossier"
        description="Review student academic standing, verified peer ratings, and proposal submission."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard/provider' },
          { label: 'My Tasks', to: '/provider/tasks' },
          { label: applicant.name, current: true },
        ]}
        actions={
          <Link to="/provider/tasks">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Tasks
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Card: Summary */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <Avatar name={applicant.name} size="xl" status="online" className="mx-auto" />
              <div>
                <h3 className="text-lg font-bold text-brand-navy">{applicant.name}</h3>
                <p className="text-xs text-slate-500 font-medium">{applicant.email}</p>
              </div>

              {applicant.verifiedStudent && (
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Verified Stanford Student</span>
                </div>
              )}

              <div className="pt-4 border-t border-surface-border text-left space-y-2 text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <GraduationCap className="h-4 w-4 text-brand-blue shrink-0" />
                  <span className="font-semibold">{applicant.university}</span>
                </div>
                <p className="text-slate-500 pl-6">{applicant.department}</p>
              </div>

              <div className="pt-4 border-t border-surface-border grid grid-cols-2 gap-2 text-center">
                <div className="p-2 rounded-lg bg-slate-50">
                  <div className="flex items-center justify-center space-x-1 text-amber-500 font-bold text-sm">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    <span>{applicant.rating}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">14 Reviews</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-sm font-bold text-brand-navy">
                    {applicant.completedTasks}
                  </span>
                  <span className="block text-[10px] text-slate-400">Gigs Done</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hiring Decision Box */}
          <Card className="border-brand-sky">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-brand-navy">Provider Decision</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Proposed Fee:</span>
                <span className="font-bold text-brand-navy">
                  ${applicant.proposedRate.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Estimated Delivery:</span>
                <span className="font-bold text-brand-navy">
                  {applicant.deliveryDays} business days
                </span>
              </div>

              {status === 'ACCEPTED' ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs text-center font-bold">
                  Proposal Accepted! Escrow reserved.
                </div>
              ) : (
                <div className="space-y-2 pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => setStatus('ACCEPTED')}
                  >
                    Accept & Lock Escrow ($150)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    onClick={() => setStatus('SHORTLISTED')}
                  >
                    {status === 'SHORTLISTED' ? 'Applicant Shortlisted' : 'Shortlist Candidate'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Application Pitch & Approach</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-surface-border">
                "{applicant.pitch}"
              </p>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Highlighted Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {applicant.skills.map((skill) => (
                    <Badge key={skill} variant="neutral" size="sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Supporting Links
                </h4>
                <div className="space-y-1">
                  {applicant.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 text-xs text-brand-blue hover:underline mr-4"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
