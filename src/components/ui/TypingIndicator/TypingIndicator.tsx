import { memo } from 'react';

interface TypingIndicatorProps {
  isVisible: boolean;
  senderName?: string;
  className?: string;
}

export const TypingIndicator = memo(
  ({ isVisible, senderName = 'AI', className = '' }: TypingIndicatorProps) => {
    if (!isVisible) return null;

    return (
      <div className={`flex justify-start mb-2 ${className}`}>
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-chat-message-in-light dark:bg-chat-message-in-dark rounded-tl-none shadow-sm">
          <span className="text-xs text-gray-500 dark:text-gray-400">{senderName}</span>
          <div className="flex gap-1">
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
              style={{ animationDelay: '150ms' }}
            />
            <span
              className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
              style={{ animationDelay: '300ms' }}
            />
          </div>
        </div>
      </div>
    );
  }
);

TypingIndicator.displayName = 'TypingIndicator';
