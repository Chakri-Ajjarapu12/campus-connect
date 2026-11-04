import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight } from 'lucide-react';
import { PageHeader, Button, Card, CardContent, EmptyState } from '../components/ui';

export const MyApplicationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ALL');

  const statusTabs = [
    { id: 'ALL', label: 'All Applications' },
    { id: 'PENDING', label: 'Pending Review' },
    { id: 'SHORTLISTED', label: 'Shortlisted' },
    { id: 'ACCEPTED', label: 'Accepted' },
    { id: 'REJECTED', label: 'Rejected' },
  ];

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="My Task Applications"
        description="Track submitted task proposals, interview shortlists, and accepted work assignments."
        breadcrumbs={[
          { label: 'Workstation', to: '/dashboard/seeker' },
          { label: 'My Applications', current: true },
        ]}
        action={
          <Link to="/tasks">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Find More Tasks
            </Button>
          </Link>
        }
      />

      {/* Status Filter Tabs */}
      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto">
        {statusTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-semibold transition-colors cursor-pointer border-b-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-brand-blue text-brand-blue'
                : 'border-transparent text-slate-500 hover:text-brand-navy'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Applications Listing Container */}
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<FileText className="h-8 w-8 text-brand-blue" />}
            title="Application Tracker Initialized"
            description="You do not have any active applications matching the selected filter. Browse available campus gigs and submit proposals to begin earning."
            action={
              <Link to="/tasks" className="mt-2 inline-block">
                <Button variant="primary" size="sm">
                  Browse Open Tasks
                </Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};
