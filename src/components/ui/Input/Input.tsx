import { memo, forwardRef, InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

export const Input = memo(
  forwardRef<HTMLInputElement, InputProps>(
    (
      {
        label,
        error,
        leftIcon,
        rightIcon,
        className = '',
        containerClassName = '',
        ...props
      },
      ref
    ) => {
      return (
        <div className={`w-full ${containerClassName}`}>
          {label && (
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {label}
            </label>
          )}
          <div className="relative">
            {leftIcon && (
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                {leftIcon}
              </div>
            )}
            <input
              ref={ref}
              className={`
                w-full px-4 py-2 rounded-lg
                bg-chat-input-light dark:bg-chat-input-dark
                text-gray-900 dark:text-white
                placeholder-gray-500 dark:placeholder-gray-400
                border border-transparent
                focus:outline-none focus:ring-2 focus:ring-whatsapp-green
                transition-colors duration-200
                ${leftIcon ? 'pl-10' : ''}
                ${rightIcon ? 'pr-10' : ''}
                ${error ? 'border-red-500 focus:ring-red-500' : ''}
                ${className}
              `}
              {...props}
            />
            {rightIcon && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {rightIcon}
              </div>
            )}
          </div>
          {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
      );
    }
  )
);

Input.displayName = 'Input';
