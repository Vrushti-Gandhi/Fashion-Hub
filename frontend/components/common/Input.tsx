import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  ...props
}) => {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center w-full">
        {icon && (
          <span className="absolute left-4 text-gray-400">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={`w-full text-xs border border-gray-200 dark:border-white/10 rounded-2xl py-3 outline-none focus:border-pink-500 bg-white dark:bg-white/5 transition-colors ${
            icon ? 'pl-11 pr-4' : 'px-4.5'
          } ${error ? 'border-rose-500 focus:border-rose-500' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-[10px] text-rose-600 font-semibold">{error}</p>
      )}
    </div>
  );
};

export default Input;
