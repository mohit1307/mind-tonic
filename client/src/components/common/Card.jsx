export default function Card({ children, className = '', hover = false, padding = true, ...props }) {
  return (
    <div
      className={`
        bg-white border border-slate-200 rounded-xl
        ${padding ? 'p-5' : ''}
        ${hover ? 'hover:border-slate-300 transition-colors duration-150 ease-out cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-between pb-3 border-b border-slate-100 mb-4 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, icon: Icon, className = '' }) {
  return (
    <h3 className={`flex items-center gap-2 text-xs font-semibold text-slate-900 ${className}`}>
      {Icon && <Icon size={16} strokeWidth={1.75} className="text-slate-700" />}
      {children}
    </h3>
  );
}
