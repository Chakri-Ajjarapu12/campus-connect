import React from 'react';
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb';

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  actions,
  action,
  badge,
  className = '',
}) => {
  const effectiveActions = actions || action;
  return (
    <div className={`space-y-3 pb-6 border-b border-surface-border mb-6 text-left ${className}`}>
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} />}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-tight">
              {title}
            </h1>
            {badge && <div>{badge}</div>}
          </div>
          {description && <p className="text-sm text-slate-500 max-w-2xl">{description}</p>}
        </div>

        {effectiveActions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">{effectiveActions}</div>
        )}
      </div>
    </div>
  );
};
