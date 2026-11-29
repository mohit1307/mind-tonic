import { forwardRef } from 'react';

const Input = forwardRef(
  (
    {
      label,
      error,
      icon: Icon,
      className = '',
      type = 'text',
      ...props
    },
    ref
  ) => {
    return (
      <div className={`flex flex-col gap-1 ${className}`}>
        {label && (
          <label className="text-xs font-semibold text-slate-700">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Icon size={16} strokeWidth={1.75} />
            </div>
          )}
          <input
            ref={ref}
            type={type}
            className={`
              w-full bg-white border border-slate-200 rounded-lg
              px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400
              focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900
              transition-colors duration-150 ease-out
              ${Icon ? 'pl-9' : ''}
              ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500' : ''}
            `}
            {...props}
          />
        </div>
        {error && (
          <p className="text-2xs text-rose-600 mt-0.5">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
