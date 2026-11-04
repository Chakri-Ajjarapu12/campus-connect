import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { PageHeader, Button, Card, CardContent, EmptyState } from '../components/ui';

export const AssignedTasksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ALL');

  const filterTabs = [
    { id: 'ALL', label: 'All Active Contracts' },
    { id: 'DUE_SOON', label: 'Due This Week' },
    { id: 'IN_PROGRESS', label: 'In Progress' },
    { id: 'UNDER_REVIEW', label: 'Under Review' },
    { id: 'REVISING', label: 'Revisions Requested' },
  ];

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Assigned Work Contracts"
        description="Monitor contracted tasks, manage upcoming deadlines, and upload your deliverables for provider review."
        breadcrumbs={[
          { label: 'Workstation', to: '/dashboard/seeker' },
          { label: 'Assigned Tasks', current: true },
        ]}
        action={
          <Link to="/tasks">
            <Button variant="outline" size="md">
              Browse More Tasks
            </Button>
          </Link>
        }
      />

      {/* Filter Tabs */}
      <div className="flex border-b border-surface-border space-x-4 overflow-x-auto">
        {filterTabs.map((tab) => (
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

      {/* Assignments Container */}
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<Briefcase className="h-8 w-8 text-brand-blue" />}
            title="Assigned Tasks Workspace Active"
            description="You currently have no assigned tasks in this view. When a task provider accepts your application, your active contract and deliverable submission controls will appear here."
            action={
              <Link to="/tasks" className="mt-2 inline-block">
                <Button variant="primary" size="sm">
                  Find Tasks to Apply
                </Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};
