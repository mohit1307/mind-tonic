import { Search, Filter, Lock } from 'lucide-react';

const STATUS_TABS = [
  { id: 'all', label: 'All Tasks' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
];

export default function TaskFilterBar({ filters, onFilterChange }) {
  return (
    <div className="space-y-3">
      {/* Search & Selectors Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={16} strokeWidth={1.75} />
          </div>
          <input
            type="text"
            placeholder="Search tasks by title or category..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full pl-9 pr-4 py-2 bg-[#f4f5f8] border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors duration-150 ease-out"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Category Filter */}
          <select
            value={filters.category || ''}
            onChange={(e) => onFilterChange({ category: e.target.value })}
            className="bg-[#f4f5f8] border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors duration-150 ease-out"
          >
            <option value="">All Categories</option>
            <option value="work">Work</option>
            <option value="study">Study</option>
            <option value="personal">Personal</option>
            <option value="health">Health</option>
            <option value="other">Other</option>
          </select>

          {/* Priority Filter */}
          <select
            value={filters.priority || ''}
            onChange={(e) => onFilterChange({ priority: e.target.value })}
            className="bg-[#f4f5f8] border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors duration-150 ease-out"
          >
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Status Segmented Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide pt-1">
        {STATUS_TABS.map((tab) => {
          const isActive = (filters.status || 'all') === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onFilterChange({ status: tab.id })}
              className={`
                px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap
                transition-colors duration-150 ease-out
                ${
                  isActive
                    ? 'bg-[#0f172a] text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }
              `}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
