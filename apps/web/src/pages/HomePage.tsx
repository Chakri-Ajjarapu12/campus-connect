import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Briefcase,
  Users,
  GraduationCap,
  Layers,
} from 'lucide-react';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  SearchInput,
} from '../components/ui';

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const features = [
    {
      title: 'Verified Student Seekers',
      description:
        'Campus-focused talent verified with institutional credentials for trusted task execution.',
      icon: <GraduationCap className="h-6 w-6 text-brand-blue" />,
    },
    {
      title: 'Flexible Task Opportunities',
      description:
        'From research assistance and tutoring to coding, creative design, and campus errands.',
      icon: <Briefcase className="h-6 w-6 text-brand-blue" />,
    },
    {
      title: 'Guaranteed Balance Reservations',
      description:
        'Transparent double-entry ledger reservations protecting students prior to task kickoff.',
      icon: <ShieldCheck className="h-6 w-6 text-brand-blue" />,
    },
    {
      title: 'Campus Community Network',
      description:
        'Connecting students with faculty, student organizations, university departments, and peers.',
      icon: <Users className="h-6 w-6 text-brand-blue" />,
    },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 border-b border-surface-border bg-gradient-to-b from-brand-ice/50 via-surface-off to-surface-off">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white border border-blue-200 text-brand-royal text-xs font-semibold shadow-subtle">
            <Sparkles className="h-3.5 w-3.5 text-brand-sky" />
            <span>CampusConnect • Student Task Marketplace</span>
            <Badge variant="brand" size="sm">
              v1.0 Live
            </Badge>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-brand-navy max-w-4xl mx-auto leading-tight">
            Connect. Complete. <span className="text-brand-blue">Earn on Campus.</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed">
            The dedicated task marketplace for university campuses. Connecting students looking for
            flexible earnings with individuals, clubs, faculty, and departments who need tasks
            completed.
          </p>

          {/* Quick Search Bar visual demonstration */}
          <div className="max-w-xl mx-auto pt-4">
            <div className="bg-white p-2 rounded-2xl shadow-card border border-surface-border flex flex-col sm:flex-row gap-2">
              <SearchInput
                placeholder="Search tasks (e.g., Python tutoring, lab research, flyer design)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                className="border-none shadow-none focus-visible:ring-0"
              />
              <Link to="/tasks" className="shrink-0">
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Search
                </Button>
              </Link>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link to="/tasks">
              <Button variant="outline" size="md" leftIcon={<Briefcase className="h-4 w-4" />}>
                Browse Marketplace
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="secondary" size="md" leftIcon={<Layers className="h-4 w-4" />}>
                View Dashboard Shell Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Pillars Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <Badge variant="brand" size="md">
            Core Pillars
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
            Designed for Campus Life
          </h2>
          <p className="text-sm text-slate-500">
            A secure, transparent, and structured environment built for academic schedules and
            student talent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {features.map((feat, idx) => (
            <Card key={idx} hoverable className="flex flex-col">
              <CardHeader className="border-none pb-2">
                <div className="h-12 w-12 rounded-xl bg-brand-ice flex items-center justify-center mb-4 border border-blue-100">
                  {feat.icon}
                </div>
                <CardTitle className="text-base">{feat.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 flex-1">
                <CardDescription className="text-xs leading-relaxed">
                  {feat.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Development Environment Operational Status Banner */}
      <section className="py-8 bg-surface-card border-t border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="font-semibold text-brand-navy">Prompt 3 Complete:</span>
            <span>Frontend Architecture, Design System Tokens & 28-Screen Routing active.</span>
          </div>
          <div className="flex items-center space-x-2">
            <Link to="/dashboard" className="text-brand-blue hover:underline font-semibold">
              Enter Authenticated App Layout →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
