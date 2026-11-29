import { forwardRef } from 'react';

const variants = {
  primary:
    'bg-[#0f172a] hover:bg-slate-800 text-white shadow-xs',
  secondary:
    'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200',
  outline:
    'border border-slate-200 text-slate-700 hover:bg-slate-50',
  ghost:
    'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white',
  success:
    'bg-emerald-600 hover:bg-emerald-700 text-white',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-xs font-medium rounded-lg',
  lg: 'px-5 py-2.5 text-sm font-medium rounded-lg',
  xl: 'px-6 py-3 text-base font-medium rounded-xl',
  icon: 'p-2 rounded-lg',
};

const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      className = '',
      disabled = false,
      loading = false,
      icon: Icon,
      iconRight: IconRight,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`
          inline-flex items-center justify-center gap-2 font-medium
          transition-colors duration-150 ease-out
          focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2
          disabled:opacity-50 disabled:cursor-not-allowed
          ${variants[variant]}
          ${sizes[size]}
          ${className}
        `}
        {...props}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : Icon ? (
          <Icon size={16} strokeWidth={1.75} className="flex-shrink-0" />
        ) : null}

        {children}

        {!loading && IconRight && (
          <IconRight size={16} strokeWidth={1.75} className="flex-shrink-0" />
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
