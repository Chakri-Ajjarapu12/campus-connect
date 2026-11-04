import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ArrowRight, Clock, DollarSign, Tag } from 'lucide-react';
import { TaskDTO, TaskCategoryDTO, TaskType } from '@campusconnect/shared';
import {
  PageHeader,
  SearchInput,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  EmptyState,
  ErrorState,
  Spinner,
  Pagination,
} from '../components/ui';
import { marketplaceService } from '../services/marketplaceService';

export const FindTasksPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [taskType, setTaskType] = useState<TaskType | 'ALL'>('ALL');
  const [categories, setCategories] = useState<TaskCategoryDTO[]>([]);
  const [tasks, setTasks] = useState<TaskDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await marketplaceService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch {
      setCategories([]);
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await marketplaceService.listTasks({
        search: searchQuery.trim() || undefined,
        categorySlug: selectedCategory !== 'all' ? selectedCategory : undefined,
        taskType: taskType !== 'ALL' ? taskType : undefined,
        page: currentPage,
        limit: 9,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      setTasks(Array.isArray(res.data) ? res.data : []);
      if (res.meta) {
        setTotalPages(res.meta.totalPages || 1);
        setTotalCount(res.meta.total || 0);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load tasks from marketplace';
      setError(msg);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategory, taskType, currentPage]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchTasks();
    }, 250);
    return () => clearTimeout(handler);
  }, [fetchTasks]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setTaskType('ALL');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Find Tasks Marketplace"
        description="Browse open student tasks, peer tutoring opportunities, research gigs, and campus errands."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Find Tasks', current: true },
        ]}
        action={
          <Link to="/tasks/new">
            <Button variant="primary" size="sm">
              Post a Task Opportunity
            </Button>
          </Link>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className="space-y-4 bg-white p-4 sm:p-5 rounded-2xl border border-surface-border shadow-subtle">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <SearchInput
              placeholder="Search by keywords, programming languages, subject codes..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              onClear={() => {
                setSearchQuery('');
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setTaskType('ALL');
                  setCurrentPage(1);
                }}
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
                onClick={() => {
                  setTaskType(TaskType.REMOTE);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  taskType === TaskType.REMOTE
                    ? 'bg-white text-brand-blue shadow-xs font-bold'
                    : 'text-slate-600 hover:text-brand-navy'
                }`}
              >
                Remote
              </button>
              <button
                type="button"
                onClick={() => {
                  setTaskType(TaskType.ON_CAMPUS);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  taskType === TaskType.ON_CAMPUS
                    ? 'bg-white text-brand-blue shadow-xs font-bold'
                    : 'text-slate-600 hover:text-brand-navy'
                }`}
              >
                On Campus
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage(1);
            }}
            className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-brand-royal text-white font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setCurrentPage(1);
              }}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-brand-royal text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Task Listing View */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>
            {isLoading
              ? 'Loading open marketplace listings...'
              : `Showing ${tasks.length} of ${totalCount} available task${totalCount === 1 ? '' : 's'}`}
          </span>
          {(searchQuery || selectedCategory !== 'all' || taskType !== 'ALL') && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-brand-blue hover:underline cursor-pointer font-medium"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-2xl border border-surface-border p-12 text-center shadow-subtle flex flex-col items-center justify-center space-y-3">
            <Spinner size="lg" />
            <p className="text-sm font-medium text-slate-600">
              Fetching live tasks from marketplace...
            </p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <ErrorState title="Failed to Load Tasks" message={error} onRetry={fetchTasks} />
        )}

        {/* Empty State */}
        {!isLoading && !error && tasks.length === 0 && (
          <div className="bg-white rounded-2xl border border-surface-border p-8 text-center shadow-subtle">
            <EmptyState
              icon={<Briefcase className="h-8 w-8 text-brand-blue" />}
              title="No Tasks Found"
              description="There are currently no active tasks matching your filter criteria. Try adjusting your search query, or post the first opportunity!"
              action={
                <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                  <Button variant="outline" size="sm" onClick={handleClearFilters}>
                    Reset Search Filters
                  </Button>
                  <Link to="/tasks/new">
                    <Button
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Post a Task
                    </Button>
                  </Link>
                </div>
              }
            />
          </div>
        )}

        {/* Task Cards Grid */}
        {!isLoading && !error && tasks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tasks.map((task) => {
              const deadlineDate = new Date(task.deadline);
              const isDueSoon = deadlineDate.getTime() - Date.now() < 3 * 24 * 60 * 60 * 1000;

              return (
                <Card
                  key={task.id}
                  className="flex flex-col justify-between border-surface-border shadow-subtle hover:border-brand-sky transition-all duration-200"
                >
                  <CardHeader className="space-y-2 pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary" size="sm">
                        {task.category?.name || 'General'}
                      </Badge>
                      <Badge
                        variant={task.taskType === TaskType.REMOTE ? 'neutral' : 'warning'}
                        size="sm"
                      >
                        {task.taskType === TaskType.REMOTE ? 'Remote' : 'On-Campus'}
                      </Badge>
                    </div>
                    <CardTitle className="text-base line-clamp-2 hover:text-brand-blue transition-colors">
                      <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-1 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {task.description}
                    </p>

                    {/* Skill tags */}
                    {task.skills && task.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {task.skills.slice(0, 3).map((skill, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                          >
                            <Tag className="w-2.5 h-2.5 mr-1 text-slate-400" />
                            {skill}
                          </span>
                        ))}
                        {task.skills.length > 3 && (
                          <span className="text-[10px] text-slate-400 font-semibold self-center">
                            +{task.skills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Meta Footer */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div className="flex items-center font-bold text-brand-navy">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-600 -mr-0.5" />
                        <span>${task.budget.toFixed(2)}</span>
                      </div>
                      <div
                        className={`flex items-center space-x-1 ${
                          isDueSoon ? 'text-amber-600 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>Due {deadlineDate.toLocaleDateString()}</span>
                      </div>
                    </div>

                    <Link to={`/tasks/${task.id}`} className="w-full block pt-1">
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full text-xs"
                        rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        View & Apply
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !error && totalPages > 1 && (
          <div className="pt-4 flex justify-center">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
