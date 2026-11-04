import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, PlusCircle } from 'lucide-react';
import { PageHeader, Button, Card, CardContent, EmptyState } from '../components/ui';

export const ProviderTasksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('ALL');

  const filterTabs = [
    { id: 'ALL', label: 'All Tasks (0)' },
    { id: 'OPEN', label: 'Open for Proposals (0)' },
    { id: 'ASSIGNED', label: 'In Progress (0)' },
    { id: 'COMPLETED', label: 'Completed (0)' },
    { id: 'DRAFTS', label: 'Drafts (0)' },
  ];

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="My Posted Tasks"
        description="Manage your published marketplace opportunities, review candidate proposals, and monitor deliverable submissions."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'My Posted Tasks', current: true },
        ]}
        action={
          <Link to="/tasks/new">
            <Button variant="primary" size="md" leftIcon={<PlusCircle className="h-4 w-4" />}>
              Post a New Task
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

      {/* Task Listing Container */}
      <Card>
        <CardContent className="p-8">
          <EmptyState
            icon={<Briefcase className="h-8 w-8 text-brand-blue" />}
            title="Task Management Active"
            description="You do not have any published tasks matching the selected filter. Create a new task opportunity to source verified student talent."
            action={
              <Link to="/tasks/new" className="mt-2 inline-block">
                <Button variant="primary" size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
                  Post a Task Opportunity
                </Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};
