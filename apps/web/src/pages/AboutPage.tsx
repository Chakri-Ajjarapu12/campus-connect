import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, GraduationCap, DollarSign } from 'lucide-react';
import { Card, CardContent, Button, Badge } from '../components/ui';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-12 text-left py-6 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <Badge variant="brand" size="md">
          About CampusConnect
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
          Empowering Student Talent Through Safe Campus Work
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          CampusConnect was created to bridge university students with flexible, skill-building gig
          opportunities. From faculty research and peer tutoring to campus errands and software
          development, we provide an escrow-backed marketplace that prioritizes trust and academic
          integrity.
        </p>
      </div>

      {/* Core Values / Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-brand-ice text-brand-blue flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-brand-navy">Double-Entry Escrow Protection</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every agreed task is fully funded upfront and locked in double-entry escrow. Students
              never work without guaranteed payment, and clients only release funds when satisfied.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-brand-navy">Verified Campus Network</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every student profile requires a validated .edu address and optional university ID
              badge, ensuring genuine collegiate peer-to-peer collaboration.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-brand-navy">Zero-Fee Student Payouts</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Students keep 100% of their earned task rates. Clear transparent ledger mechanics
              ensure students build savings alongside real-world portfolio deliverables.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Mission Statement */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-brand-navy to-brand-royal text-white space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Our Commitment to Academic Integrity</h2>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
          CampusConnect does not permit contract cheating or writing graded academic assignments on
          behalf of others. Our platform strictly moderates content to foster legitimate tutoring,
          laboratory programming, research data collection, and extracurricular campus projects.
        </p>
        <div className="pt-2">
          <Link to="/tasks">
            <Button
              variant="outline"
              size="sm"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              Browse Open Opportunities &rarr;
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
