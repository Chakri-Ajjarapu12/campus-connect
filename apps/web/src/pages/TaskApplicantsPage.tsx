import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Users } from 'lucide-react';
import { PageHeader, Card, CardContent, EmptyState } from '../components/ui';

export const TaskApplicantsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('ALL');

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Task Applicants & Candidates"
        description="Inspect submitted student proposals, review candidate portfolios, and accept student work contracts."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'My Posted Tasks', to: '/provider/tasks' },
          { label: id ? `Applicants (#${id.slice(0, 8)})` : 'Task Applicants', current: true },
        ]}
      />

      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('ALL')}
          className={`pb-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'ALL'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500'
          }`}
        >
          All Candidates
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('PENDING')}
          className={`pb-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'PENDING'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500'
          }`}
        >
          Pending Review
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('SHORTLISTED')}
          className={`pb-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'SHORTLISTED'
              ? 'border-brand-blue text-brand-blue'
              : 'border-transparent text-slate-500'
          }`}
        >
          Shortlisted
        </button>
      </div>

      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<Users className="h-8 w-8 text-brand-blue" />}
            title="Candidate Pipeline Initialized"
            description="No proposals submitted yet for this listing. As students discover your task in the marketplace, their applications will populate here."
          />
        </CardContent>
      </Card>
    </div>
  );
};
