import React from 'react';
import { Link } from 'react-router-dom';
import { Users, CheckSquare, AlertTriangle, DollarSign, Activity, TrendingUp } from 'lucide-react';
import { PageHeader, Badge, Button } from '../components/ui';

export const AdminDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Platform Governance & Telemetry"
        description="Marketplace oversight, user verification queue, task moderation, and financial escrow custody."
        badge={
          <Badge variant="danger" size="md">
            SuperAdmin Chamber
          </Badge>
        }
        actions={
          <Link to="/admin/disputes">
            <Button variant="danger" size="sm" leftIcon={<AlertTriangle className="h-4 w-4" />}>
              Review Disputes (2)
            </Button>
          </Link>
        }
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">
              Total Registered Users
            </span>
            <Users className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-white">1,482</span>
            <span className="text-xs text-emerald-400 font-semibold">+14% this month</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">1,120 Students • 362 Providers</p>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">
              Gross Marketplace GMV
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-white">$48,250.00</span>
            <span className="text-xs text-slate-400">USD</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">All settled task disbursements</p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">Escrow in Custody</span>
            <DollarSign className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-white">$14,800.00</span>
            <span className="text-xs text-amber-400 font-medium">Reserved</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Double-entry locked liabilities</p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase font-bold tracking-wider">
              Open Disputes / Flags
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-white">2</span>
            <span className="text-xs text-rose-400 font-semibold">Requires arbitration</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">3 tasks pending moderation</p>
        </div>
      </div>

      {/* Operational Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/users"
          className="p-6 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
            User Directory & Student IDs &rarr;
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Review student verification submissions, inspect campus domain affiliations, and manage
            user suspensions.
          </p>
        </Link>

        <Link
          to="/admin/tasks"
          className="p-6 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckSquare className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors">
            Task & Taxonomy Moderation &rarr;
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Moderate flagged task listings, audit academic integrity violations, and curate
            marketplace taxonomies.
          </p>
        </Link>

        <Link
          to="/admin/disputes"
          className="p-6 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors group space-y-3"
        >
          <div className="h-10 w-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-white group-hover:text-rose-400 transition-colors">
            Dispute Arbitration Chamber &rarr;
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Arbitrate conflicted contracts, review submitted deliverable logs, and issue binding
            escrow settlement transfers.
          </p>
        </Link>
      </div>

      {/* System Activity Stream */}
      <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            <span>Recent Platform Events & Audit Log</span>
          </h3>
          <span className="text-[11px] text-slate-500">Live Telemetry</span>
        </div>

        <div className="divide-y divide-slate-800/80 text-xs">
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-slate-300">
                Escrow released for contract #TASK-1049 ($150.00)
              </span>
            </div>
            <span className="text-slate-500 text-[11px]">8 minutes ago</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              <span className="text-slate-300">
                New student verified: Maya Patel (Stanford .edu)
              </span>
            </div>
            <span className="text-slate-500 text-[11px]">24 minutes ago</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="text-slate-300">
                New task posted: Machine Learning Annotation ($200.00)
              </span>
            </div>
            <span className="text-slate-500 text-[11px]">1 hour ago</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              <span className="text-slate-300">Dispute docket opened for contract #TASK-1022</span>
            </div>
            <span className="text-slate-500 text-[11px]">3 hours ago</span>
          </div>
        </div>
      </div>
    </div>
  );
};
