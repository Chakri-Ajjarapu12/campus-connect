import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, Briefcase, ArrowRight } from 'lucide-react';
import { PageHeader, SearchInput, Button, EmptyState } from '../components/ui';

export const FindTasksPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [taskType, setTaskType] = useState<'ALL' | 'REMOTE' | 'ON_CAMPUS'>('ALL');

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'academic-tutoring', label: 'Tutoring' },
    { id: 'web-development', label: 'Web Dev' },
    { id: 'graphic-design', label: 'Graphic Design' },
    { id: 'research-assistance', label: 'Research' },
    { id: 'data-entry', label: 'Data Entry' },
    { id: 'writing-and-editing', label: 'Writing' },
    { id: 'campus-errands', label: 'Errands' },
  ];

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Find Tasks Marketplace"
        description="Browse open student tasks, peer tutoring opportunities, research gigs, and campus errands."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Find Tasks', current: true },
        ]}
      />

      {/* Search & Filter Toolbar */}
      <div className="space-y-4 bg-white p-4 sm:p-5 rounded-2xl border border-surface-border shadow-subtle">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <SearchInput
              placeholder="Search by keywords, programming languages, subject codes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
            />
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTaskType('ALL')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  taskType === 'ALL'
                    ? 'bg-white text-brand-blue shadow-xs font-bold'
                    : 'text-slate-600 hover:text-brand-navy'
                }`}
              >
                All Gigs
              </button>
              <button
                type="button"
                onClick={() => setTaskType('REMOTE')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  taskType === 'REMOTE'
                    ? 'bg-white text-brand-blue shadow-xs font-bold'
                    : 'text-slate-600 hover:text-brand-navy'
                }`}
              >
                Remote
              </button>
              <button
                type="button"
                onClick={() => setTaskType('ON_CAMPUS')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  taskType === 'ON_CAMPUS'
                    ? 'bg-white text-brand-blue shadow-xs font-bold'
                    : 'text-slate-600 hover:text-brand-navy'
                }`}
              >
                On Campus
              </button>
            </div>
            <Button
              variant="outline"
              size="md"
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            >
              Filters
            </Button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-brand-royal text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task Listing / Empty State */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Displaying open marketplace listings</span>
          <span>Target Phase: Phase 5 (Task Discovery API)</span>
        </div>

        {/* Structured Task Discovery Empty State */}
        <div className="bg-white rounded-2xl border border-surface-border p-8 text-center shadow-subtle">
          <EmptyState
            icon={<Briefcase className="h-8 w-8 text-brand-blue" />}
            title="Task Discovery Engine Ready"
            description="The marketplace search, category taxonomies, and filter architecture are established. Live database task search will be wired in Phase 5 (Prompt 14)."
            action={
              <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                <Link to="/tasks/new">
                  <Button variant="outline" size="sm">
                    Post a Task Opportunity
                  </Button>
                </Link>
                <Link to="/dashboard/seeker">
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Return to Seeker Dashboard
                  </Button>
                </Link>
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
};
