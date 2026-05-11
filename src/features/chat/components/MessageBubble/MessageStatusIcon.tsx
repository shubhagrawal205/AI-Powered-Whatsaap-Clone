import { memo } from 'react';
import type { MessageStatus } from '@/types';

interface MessageStatusIconProps {
  status: MessageStatus;
  size?: 'sm' | 'md';
}

export const MessageStatusIcon = memo(({ status, size = 'md' }: MessageStatusIconProps) => {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  
  const colorClass = status === 'seen' 
    ? 'text-blue-500' 
    : 'text-gray-400 dark:text-gray-500';

  if (status === 'sending') {
    return (
      <svg className={`${sizeClass} ${colorClass}`} fill="none" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeDasharray="31.416" strokeDashoffset="10">
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 12 12"
            to="360 12 12"
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
      </svg>
    );
  }

  if (status === 'sent') {
    return (
      <svg className={`${sizeClass} ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    );
  }

  // delivered or seen - double check
  return (
    <svg className={`${sizeClass} ${colorClass}`} viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2 13l4 4L16 7" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 13l4 4L22 7" />
    </svg>
  );
});

MessageStatusIcon.displayName = 'MessageStatusIcon';
