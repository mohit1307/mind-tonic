import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  Ban,
  Shield,
  Clock,
  ArrowUpDown,
  MoreVertical,
} from 'lucide-react';
import adminService from '../../services/adminService';

export default function AdminUsers() {
  const [users, setUsers] = useState([
    {
      id: 'u-1',
      name: 'Rohan Kumar',
      email: 'rohan.kumar@college.edu',
      initials: 'RK',
      role: 'student',
      status: 'active',
      joinedAt: '2 min ago',
      tasksCount: 14,
    },
    {
      id: 'u-2',
      name: 'Sneha Patel',
      email: 'sneha.patel@tech.ac.in',
      initials: 'SP',
      role: 'student',
      status: 'active',
      joinedAt: '5 min ago',
      tasksCount: 22,
    },
    {
      id: 'u-3',
      name: 'Aman Kapoor',
      email: 'aman.kapoor@univ.edu',
      initials: 'AK',
      role: 'student',
      status: 'active',
      joinedAt: '8 min ago',
      tasksCount: 9,
    },
    {
      id: 'u-4',
      name: 'Priya Sharma',
      email: 'priya.sharma@iit.ac.in',
      initials: 'PS',
      role: 'student',
      status: 'active',
      joinedAt: '15 min ago',
      tasksCount: 31,
    },
    {
      id: 'u-5',
      name: 'Mohit Jindal',
      email: 'mohit@mindtonic.ai',
      initials: 'MJ',
      role: 'student',
      status: 'active',
      joinedAt: '1 hour ago',
      tasksCount: 12,
    },
  ]);

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminService.getUsers({
        search,
        status: filterStatus !== 'all' ? filterStatus : undefined,
      });
      if (res?.users) {
        setUsers(res.users);
      }
    } catch (err) {
      console.warn('Admin user fetch fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [filterStatus]);

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      await adminService.updateUserStatus(user.id, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
      setActionMessage(`User ${user.name} is now ${nextStatus}.`);
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users size={20} strokeWidth={1.75} className="text-slate-800" />
            User Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage registered accounts, view routines, and adjust privileges.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={16} strokeWidth={1.75} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user by name or email..."
              className="bg-white text-xs text-slate-900 placeholder-slate-400 pl-9 pr-3.5 py-1.5 rounded-lg border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none w-64 transition-colors duration-150 ease-out"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white text-xs text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 outline-none transition-colors duration-150 ease-out"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {actionMessage && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {actionMessage}
        </div>
      )}

      {/* Users Table Card */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Tasks</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70 transition-colors duration-150 ease-out">
                  <td className="py-3.5 px-5 flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#0f172a] flex items-center justify-center text-white font-bold text-2xs flex-shrink-0">
                      {user.initials || 'U'}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{user.name}</div>
                      <div className="text-2xs text-slate-500">{user.email}</div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded text-2xs font-medium bg-slate-100 text-slate-700 border border-slate-200 capitalize">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-2xs font-semibold flex items-center gap-1.5 w-fit ${
                        user.status === 'active'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                      {user.status === 'active' ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {user.tasksCount || 0}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {user.joinedAt}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => handleToggleStatus(user)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors duration-150 ease-out ${
                        user.status === 'active'
                          ? 'bg-white hover:bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {user.status === 'active' ? 'Suspend' : 'Reactivate'}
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
}
