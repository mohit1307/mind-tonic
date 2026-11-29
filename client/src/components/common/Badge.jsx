const sizeClasses = {
  sm: 'px-1.5 py-0.5 text-[10px]',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-2.5 py-1 text-xs',
};

const colorClasses = {
  accent: 'bg-slate-100 text-slate-800 border-slate-200',
  secondary: 'bg-slate-100 text-slate-700 border-slate-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-slate-50 text-slate-600 border-slate-200',
};

export default function Badge({ children, color = 'neutral', size = 'md', dot = false, className = '' }) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-medium rounded border
        ${sizeClasses[size]}
        ${colorClasses[color] || colorClasses.neutral}
        ${className}
      `}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}
