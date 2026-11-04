import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  GraduationCap,
  MapPin,
  Calendar,
  Star,
  Edit,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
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

export const UserProfilePage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isOwnProfile = !id || id === 'me';

  const user = {
    name: 'Alex Rivera',
    handle: '@alexrivera',
    university: 'Stanford University',
    department: 'Computer Science, Class of 2025',
    verifiedStudent: true,
    joinedDate: 'September 2024',
    rating: 4.95,
    reviewCount: 22,
    tasksCompleted: 18,
    completionRate: '100%',
    bio: 'Junior CS student specializing in full-stack web development and database architecture. Experienced with React, Node.js, Python, and PostgreSQL. Excited to help campus faculty and student teams build impactful tools.',
    skills: [
      'React & TypeScript',
      'Python',
      'PostgreSQL',
      'Tailwind CSS',
      'Data Analysis',
      'API Integration',
      'Git & CI/CD',
      'Technical Writing',
    ],
    links: [
      { label: 'GitHub', url: 'https://github.com' },
      { label: 'Portfolio', url: 'https://alexrivera.dev' },
      { label: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  };

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title={isOwnProfile ? 'My Student Profile' : `${user.name}'s Profile`}
        description="Public campus credentials, peer ratings, verified student standing, and completed task portfolio."
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: isOwnProfile ? 'My Profile' : user.name, current: true },
        ]}
        actions={
          isOwnProfile ? (
            <Link to="/profile/edit">
              <Button variant="outline" size="sm" leftIcon={<Edit className="h-4 w-4" />}>
                Edit Profile
              </Button>
            </Link>
          ) : (
            <Link to="/tasks/new">
              <Button variant="primary" size="sm">
                Hire Student
              </Button>
            </Link>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Identity Card */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center">
                <Avatar name={user.name} size="xl" status="online" className="h-20 w-20 text-2xl" />
                <h3 className="mt-4 text-lg font-bold text-brand-navy">{user.name}</h3>
                <p className="text-xs text-slate-500 font-medium">{user.handle}</p>

                {user.verifiedStudent && (
                  <div className="mt-3 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span>Verified Student ID</span>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-surface-border text-left space-y-3 text-xs text-slate-600">
                <div className="flex items-center space-x-2.5">
                  <GraduationCap className="h-4 w-4 text-brand-blue shrink-0" />
                  <span className="font-medium truncate">{user.university}</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{user.department}</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Joined {user.joinedDate}</span>
                </div>
              </div>

              {/* External Links */}
              <div className="mt-6 pt-6 border-t border-surface-border text-left">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Portfolio & Profiles
                </h4>
                <div className="space-y-1.5">
                  {user.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between text-xs text-brand-blue hover:text-brand-navy py-1"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Platform Metrics */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">Reputation Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-surface-border text-xs">
                <span className="text-slate-500">Marketplace Rating</span>
                <div className="flex items-center space-x-1 font-bold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  <span>{user.rating}</span>
                  <span className="text-slate-400 font-normal">({user.reviewCount})</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-surface-border text-xs">
                <span className="text-slate-500">Completed Contracts</span>
                <span className="font-bold text-brand-navy">{user.tasksCompleted} tasks</span>
              </div>
              <div className="flex items-center justify-between py-2 text-xs">
                <span className="text-slate-500">On-Time Deliveries</span>
                <Badge variant="success" size="sm">
                  {user.completionRate}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Bio, Skills & Verified Reviews */}
        <div className="lg:col-span-2 space-y-6">
          {/* About Bio */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">About Me</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 leading-relaxed">{user.bio}</p>
            </CardContent>
          </Card>

          {/* Skills & Competencies */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Verified Skills & Tools</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <Badge key={skill} variant="neutral" size="md">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Reviews */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold">Client & Peer Reviews</CardTitle>
              <span className="text-xs text-slate-500">22 verified ratings</span>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-surface-border space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Avatar name="Dr. Michael Hayes" size="xs" />
                    <span className="text-xs font-bold text-brand-navy">Dr. Michael Hayes</span>
                    <span className="text-[11px] text-slate-400">• CS Dept Lab</span>
                  </div>
                  <div className="flex items-center space-x-1 text-amber-500 text-xs font-bold">
                    <Star className="h-3 w-3 fill-amber-400" />
                    <span>5.0</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  "Alex delivered an exceptional Python data parsing script well before the
                  deadline. Clean git commits and great communication throughout."
                </p>
                <div className="text-[10px] text-slate-400">
                  Task: Research Data Pipeline Automation • 2 weeks ago
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-surface-border space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Avatar name="Sarah Jenkins" size="xs" />
                    <span className="text-xs font-bold text-brand-navy">Sarah Jenkins</span>
                    <span className="text-[11px] text-slate-400">• Student Council</span>
                  </div>
                  <div className="flex items-center space-x-1 text-amber-500 text-xs font-bold">
                    <Star className="h-3 w-3 fill-amber-400" />
                    <span>5.0</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  "Great work creating our student club landing page. Responsive design is flawless
                  on mobile."
                </p>
                <div className="text-[10px] text-slate-400">
                  Task: Club Portal Frontend Implementation • 1 month ago
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
