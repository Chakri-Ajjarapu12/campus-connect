import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { PageHeader, SearchInput } from '../components/ui';

interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'WORK_SEEKER' | 'TASK_PROVIDER' | 'ADMIN';
  university: string;
  idVerified: boolean;
  status: 'ACTIVE' | 'SUSPENDED';
  joinedDate: string;
}

export const AdminUsersPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'WORK_SEEKER' | 'TASK_PROVIDER'>('ALL');
  const [users, setUsers] = useState<AdminUserRecord[]>([
    {
      id: 'usr-1',
      name: 'Alex Rivera',
      email: 'alex.rivera@stanford.edu',
      role: 'WORK_SEEKER',
      university: 'Stanford University',
      idVerified: true,
      status: 'ACTIVE',
      joinedDate: 'Sep 2024',
    },
    {
      id: 'usr-2',
      name: 'Dr. Michael Hayes',
      email: 'm.hayes@cs.stanford.edu',
      role: 'TASK_PROVIDER',
      university: 'Stanford University',
      idVerified: true,
      status: 'ACTIVE',
      joinedDate: 'Aug 2024',
    },
    {
      id: 'usr-3',
      name: 'Priya Sharma',
      email: 'psharma@berkeley.edu',
      role: 'WORK_SEEKER',
      university: 'UC Berkeley',
      idVerified: false,
      status: 'ACTIVE',
      joinedDate: 'Oct 2024',
    },
    {
      id: 'usr-4',
      name: 'Marcus Vance',
      email: 'marcus@agencypartners.io',
      role: 'TASK_PROVIDER',
      university: 'External Provider',
      idVerified: false,
      status: 'SUSPENDED',
      joinedDate: 'Jul 2024',
    },
  ]);

  const toggleStatus = (id: string) => {
    setUsers(
      users.map((u) =>
        u.id === id ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : u,
      ),
    );
  };

  const verifyId = (id: string) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, idVerified: true } : u)));
  };

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.university.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="User Directory & Verification Queue"
        description="Inspect member records, verify student institutional documentation, and enforce platform access controls."
        breadcrumbs={[
          { label: 'Admin', to: '/admin' },
          { label: 'User Directory', current: true },
        ]}
      />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
        <div className="flex-1">
          <SearchInput
            placeholder="Search by student name, campus email (.edu), university..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
          />
        </div>
        <div className="flex items-center space-x-2">
          {(
            [
              { key: 'ALL', label: 'All Roles' },
              { key: 'WORK_SEEKER', label: 'Students' },
              { key: 'TASK_PROVIDER', label: 'Providers' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                roleFilter === tab.key
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* User Table */}
      <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div>
                      <p className="font-bold text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-400">{user.email}</p>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        user.role === 'WORK_SEEKER'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      }`}
                    >
                      {user.role === 'WORK_SEEKER' ? 'Student' : 'Provider'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="truncate max-w-[150px] inline-block">{user.university}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    {user.idVerified ? (
                      <span className="inline-flex items-center space-x-1 text-emerald-400 font-medium">
                        <CheckCircle className="h-3.5 w-3.5" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-amber-400 font-medium">
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        <span>Pending Upload</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        user.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    {!user.idVerified && (
                      <button
                        onClick={() => verifyId(user.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Approve ID
                      </button>
                    )}
                    <button
                      onClick={() => toggleStatus(user.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        user.status === 'ACTIVE'
                          ? 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {user.status === 'ACTIVE' ? 'Suspend' : 'Reinstate'}
                    </button>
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
