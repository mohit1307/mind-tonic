import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Moon,
  Sun,
  Settings,
  LogOut,
  Sparkles,
  Shield,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import NotificationDropdown from './NotificationDropdown';

export default function TopBar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const q = searchQuery.trim().toLowerCase();
    if (q.startsWith('task') || q.includes('todo') || q.includes('dsa') || q.includes('placement')) {
      navigate(`/app/tasks?search=${encodeURIComponent(searchQuery.trim())}`);
    } else if (q.startsWith('habit') || q.includes('workout') || q.includes('streak')) {
      navigate(`/app/habits`);
    } else if (q.includes('schedule') || q.includes('routine') || q.includes('timetable')) {
      navigate(`/app/routine`);
    } else {
      navigate(`/app/assistant?prompt=${encodeURIComponent(searchQuery.trim())}`);
    }
    setSearchQuery('');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 ease-out"
      >
        <Menu size={20} strokeWidth={1.75} />
      </button>

      {/* Center: Search Bar */}
      <div className="flex-1 max-w-md">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, habits, or ask anything... (Ctrl + K)"
            className="w-full bg-[#f4f5f8] text-slate-900 placeholder-slate-400 text-xs sm:text-sm pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:border-slate-400 focus:bg-white focus:outline-none transition-colors duration-200 ease-out"
          />
        </form>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Admin Switch shortcut */}
        {(user?.role === 'admin' || user?.email === 'admin@mindtonic.ai') && (
          <button
            onClick={() => navigate('/admin')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors duration-150 ease-out"
            title="Open Admin Panel"
          >
            <Shield size={14} strokeWidth={1.75} />
            <span>Admin</span>
          </button>
        )}

        {/* Notifications */}
        <NotificationDropdown />

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 ease-out"
          title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {isDark ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
        </button>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-slate-300 transition-all duration-150 ease-out"
          >
            <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white flex items-center justify-center text-xs font-semibold">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'M'}
            </div>
          </button>

          {userDropdownOpen && (
            <div
              onMouseLeave={() => setUserDropdownOpen(false)}
              className="absolute right-0 mt-2 w-56 rounded-xl bg-white p-1.5 shadow-lg border border-slate-200 z-50"
            >
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'Mohit Jindal'}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email || 'user@mindtonic.ai'}</p>
              </div>

              {(user?.role === 'admin' || user?.email === 'admin@mindtonic.ai') && (
                <button
                  onClick={() => {
                    navigate('/admin');
                    setUserDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors duration-150 ease-out"
                >
                  <Shield size={14} strokeWidth={1.75} />
                  <span>Admin Panel</span>
                </button>
              )}

              <button
                onClick={() => {
                  navigate('/app/assistant');
                  setUserDropdownOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors duration-150 ease-out"
              >
                <Sparkles size={14} strokeWidth={1.75} />
                <span>AI Assistant</span>
              </button>

              <button
                onClick={() => {
                  navigate('/app/settings');
                  setUserDropdownOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors duration-150 ease-out"
              >
                <Settings size={14} strokeWidth={1.75} />
                <span>Settings</span>
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-150 ease-out mt-1"
              >
                <LogOut size={14} strokeWidth={1.75} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
