import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Brain,
  LayoutDashboard,
  Users,
  BarChart2,
  Settings,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  ExternalLink,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';

const ADMIN_NAV_ITEMS = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { name: 'Users', path: '/admin/users', icon: Users },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart2 },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
  { name: 'Logs', path: '/admin/logs', icon: FileText },
];

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [systemOnline, setSystemOnline] = useState(true);

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await api.get('/health');
        if (res?.success) {
          setSystemOnline(true);
        }
      } catch {
        setSystemOnline(false);
      }
    }
    checkHealth();
  }, []);

  const initials = (user?.name || user?.email || 'AD')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
          to="/admin"
          className={`flex items-center gap-3 ${
            collapsed ? 'justify-center' : 'min-w-0 flex-1'
          }`}
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-8 h-8 rounded-lg bg-[#0f172a] text-white flex-shrink-0 flex items-center justify-center">
            <Brain size={18} strokeWidth={1.75} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-semibold text-sm text-slate-900 leading-tight truncate">
                Mind Tonic
              </div>
              <div className="text-[11px] text-slate-400 font-normal truncate uppercase tracking-wide">
                Admin Console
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

        {/* Desktop collapse toggle */}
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

      {/* Navigation Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-hide">
        {ADMIN_NAV_ITEMS.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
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
              <IconComponent size={18} strokeWidth={1.75} className="flex-shrink-0" />

              {!collapsed && (
                <span className="truncate flex-1 tracking-normal">{item.name}</span>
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

      {/* System Status Pill */}
      {!collapsed && (
        <div className="px-3 pb-3">
          <div className="p-2.5 rounded-lg border border-slate-200 bg-[#f4f5f8] flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">System Status</span>
            <span className="flex items-center gap-1.5 text-slate-900 font-medium">
              <span className={`w-2 h-2 rounded-full ${systemOnline ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              {systemOnline ? 'Online' : 'Degraded'}
            </span>
          </div>
        </div>
      )}

      {/* Admin User Footer */}
      <div className="p-3 border-t border-slate-200 bg-white">
        <div className="relative">
          <button
            onClick={() => setAdminMenuOpen(!adminMenuOpen)}
            className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 transition-colors duration-150 ease-out text-left ${
              collapsed ? 'justify-center p-1' : ''
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {initials}
            </div>

            {!collapsed && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {user?.name || 'Administrator'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate capitalize">
                    {user?.role || 'admin'}
                  </p>
                </div>
                <ChevronDown size={14} strokeWidth={1.75} className="text-slate-400" />
              </>
            )}
          </button>

          {adminMenuOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 rounded-lg bg-white border border-slate-200 p-1 shadow-lg z-50">
              <button
                onClick={() => {
                  setAdminMenuOpen(false);
                  navigate('/app/dashboard');
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-md transition-colors duration-150 ease-out"
              >
                <ExternalLink size={14} strokeWidth={1.75} />
                <span>Go to Student App</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-md transition-colors duration-150 ease-out mt-1"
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
