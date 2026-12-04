import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Brain,
  Home,
  Calendar,
  CheckSquare,
  Flame,
  Sparkles,
  GraduationCap,
  Folder,
  Wallet,
  BarChart2,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Award,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useTaskContext } from '../../context/TaskContext';

const ICON_MAP = {
  Home,
  Calendar,
  CheckSquare,
  Flame,
  Sparkles,
  GraduationCap,
  Folder,
  Wallet,
  BarChart2,
  Settings,
};

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/app/dashboard', icon: 'Home' },
  { name: 'My Routine', path: '/app/routine', icon: 'Calendar' },
  { name: 'Tasks', path: '/app/tasks', icon: 'CheckSquare', hasBadge: true },
  { name: 'Habits', path: '/app/habits', icon: 'Flame' },
  { name: 'AI Assistant', path: '/app/assistant', icon: 'Sparkles' },
  { name: 'Learning', path: '/app/learning', icon: 'GraduationCap' },
  { name: 'Documents', path: '/app/documents', icon: 'Folder' },
  { name: 'Expenses', path: '/app/expenses', icon: 'Wallet' },
  { name: 'Analytics', path: '/app/analytics', icon: 'BarChart2' },
  { name: 'Settings', path: '/app/settings', icon: 'Settings' },
];

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  let pendingCount = 0;
  try {
    const taskContext = useTaskContext();
    if (taskContext?.stats?.pending !== undefined) {
      pendingCount = taskContext.stats.pending;
    }
  } catch {
    // fallback
  }

  const getInitials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none text-slate-600">
      {/* Brand Header */}
      <div
        className={`flex items-center ${
          collapsed ? 'justify-center px-2' : 'justify-between px-5'
        } h-16 border-b border-slate-200 relative`}
      >
        <NavLink
          to="/app/dashboard"
          className={`flex items-center gap-3 ${
            collapsed ? 'justify-center' : 'min-w-0 flex-1'
          }`}
          onClick={() => setMobileOpen(false)}
        >
          {/* Rule 1: Single dark accent color (#0f172a), no gradients */}
          <div className="w-8 h-8 rounded-lg bg-[#0f172a] text-white flex-shrink-0 flex items-center justify-center">
            <Brain size={18} strokeWidth={1.75} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-semibold text-sm text-slate-900 leading-tight truncate">
                Mind Tonic
              </div>
              <div className="text-[11px] text-slate-400 font-normal truncate">
                Productivity System
              </div>
            </div>
          )}
        </NavLink>

        {/* Mobile close */}
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        {/* Desktop collapse toggle - Rule 6: nested corner math & no overlap */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`hidden lg:flex items-center justify-center transition-colors duration-150 ease-out ${
            collapsed
              ? 'absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm z-50'
              : 'p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100'
          }`}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={14} strokeWidth={1.75} /> : <ChevronLeft size={16} strokeWidth={1.75} />}
        </button>
      </div>

      {/* Navigation Links - Rule 5: items in group 8-12px apart, active item has single dark accent */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-hide">
        {NAV_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.icon];
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium
                transition-colors duration-150 ease-out relative group
                ${
                  isActive
                    ? 'bg-[#0f172a] text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }
                ${collapsed ? 'justify-center px-2' : ''}
              `}
              title={collapsed ? item.name : undefined}
            >
              {Icon && (
                <Icon size={18} strokeWidth={1.75} className="flex-shrink-0" />
              )}

              {!collapsed && (
                <span className="truncate flex-1 tracking-normal">{item.name}</span>
              )}

              {/* Actionable status badge only (Rule 3) */}
              {!collapsed && item.hasBadge && pendingCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-semibold flex items-center justify-center">
                  {pendingCount}
                </span>
              )}

              {collapsed && (
                <div className="hidden group-hover:block absolute left-full ml-2 px-2.5 py-1 rounded-md bg-[#0f172a] text-white text-xs font-medium whitespace-nowrap z-50 shadow-md pointer-events-none">
                  {item.name}
                </div>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Workspace Summary Footer */}
      {!collapsed && (
        <div className="px-3 pb-3">
          <div className="p-3 rounded-lg border border-slate-200 bg-[#f4f5f8] text-slate-800">
            <div className="flex items-center gap-2">
              <Award size={16} strokeWidth={1.75} className="text-[#0f172a]" />
              <span className="text-xs font-semibold text-slate-900">
                {pendingCount === 0 ? 'Inbox Clear' : `${pendingCount} Pending`}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              {pendingCount === 0
                ? 'All tasks on track today'
                : 'Tasks awaiting completion'}
            </p>
          </div>
        </div>
      )}

      {/* User Footer */}
      <div className="p-3 border-t border-slate-200 bg-white">
        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 transition-colors duration-150 ease-out text-left ${
              collapsed ? 'justify-center p-1' : ''
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {getInitials(user?.name || user?.email)}
            </div>

            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {user?.name || 'Student'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate capitalize">
                    {user?.role || 'student'}
                  </p>
                </div>
                <ChevronDown size={14} strokeWidth={1.75} className="text-slate-400" />
              </>
            )}
          </button>

          {userMenuOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 rounded-lg bg-white border border-slate-200 p-1 shadow-lg z-50">
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/app/settings');
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md transition-colors duration-150 ease-out"
              >
                <Settings size={14} strokeWidth={1.75} />
                <span>Settings</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-md transition-colors duration-150 ease-out"
              >
                <LogOut size={14} strokeWidth={1.75} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ease-out ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
        />
      )}

      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {navContent}
      </aside>
    </>
  );
}
