import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import { PageHeader } from '../components/ui';

interface FlaggedTask {
  id: string;
  title: string;
  provider: string;
  category: string;
  budget: number;
  flagReason: string;
  flagCount: number;
  status: 'FLAGGED' | 'RESOLVED' | 'SUSPENDED';
}

export const AdminTasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<FlaggedTask[]>([
    {
      id: 'task-101',
      title: 'Write my entire CS106B Final Project Code',
      provider: 'Undergrad Student #441',
      category: 'Academic Tutoring',
      budget: 150.0,
      flagReason: 'Academic Honor Code Violation (Contract Cheating)',
      flagCount: 4,
      status: 'FLAGGED',
    },
    {
      id: 'task-102',
      title: 'Campus Ambassador Crypto Referral Drive',
      provider: 'External Venture LLC',
      category: 'Marketing',
      budget: 75.0,
      flagReason: 'Commercial Spam / Multi-Level Marketing',
      flagCount: 2,
      status: 'FLAGGED',
    },
    {
      id: 'task-103',
      title: 'Bioinformatics RNA Sequence Analysis Script',
      provider: 'Genomics Lab Assistant',
      category: 'Research Assistance',
      budget: 250.0,
      flagReason: 'Unclear deliverable criteria reported by applicant',
      flagCount: 1,
      status: 'FLAGGED',
    },
  ]);

  const handleDismiss = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: 'RESOLVED' } : t)));
  };

  const handleSuspend = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: 'SUSPENDED' } : t)));
  };

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Task & Content Moderation"
        description="Audit flagged opportunities, uphold academic integrity policies, and curate campus listings."
        breadcrumbs={[
          { label: 'Admin', to: '/admin' },
          { label: 'Task Moderation', current: true },
        ]}
      />

      {/* Moderation Rules Alert */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start space-x-3">
        <Flag className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-white">Academic Integrity Enforcement Standard</p>
          <p className="text-slate-400 leading-relaxed">
            CampusConnect strictly forbids contract cheating, ghostwriting graded assignments, and
            unauthorized test assistance. Listings found in violation must be permanently suspended
            and associated escrow refunded to provider accounts.
          </p>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Flagged Listings Queue ({tasks.filter((t) => t.status === 'FLAGGED').length} Active)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Task Listing</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Flag Violation Reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Moderator Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div>
                      <p className="font-bold text-white max-w-xs truncate">{task.title}</p>
                      <p className="text-[11px] text-slate-400">By {task.provider}</p>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="text-slate-300 font-medium">{task.category}</span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">${task.budget.toFixed(2)}</td>
                  <td className="py-3.5 px-4">
                    <div className="space-y-0.5">
                      <p className="text-rose-400 font-semibold">{task.flagReason}</p>
                      <p className="text-[10px] text-slate-500">{task.flagCount} peer flags</p>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        task.status === 'FLAGGED'
                          ? 'bg-rose-500/20 text-rose-300'
                          : task.status === 'RESOLVED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400 line-through'
                      }`}
                    >
                      {task.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    {task.status === 'FLAGGED' && (
                      <>
                        <button
                          onClick={() => handleDismiss(task.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Dismiss Flag
                        </button>
                        <button
                          onClick={() => handleSuspend(task.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Suspend Task
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
