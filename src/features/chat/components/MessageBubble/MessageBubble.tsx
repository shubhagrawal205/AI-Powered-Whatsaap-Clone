import { memo } from 'react';
import { formatMessageTime } from '@/utils';
import { MessageStatusIcon } from './MessageStatusIcon';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showTail?: boolean;
}

export const MessageBubble = memo(({ message, isOwn, showTail = true }: MessageBubbleProps) => {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
      <div
        className={`
          relative max-w-[65%] px-3 py-2 rounded-lg shadow-sm
          ${isOwn 
            ? 'bg-chat-message-out-light dark:bg-chat-message-out-dark' 
            : 'bg-chat-message-in-light dark:bg-chat-message-in-dark'
          }
          ${showTail ? (isOwn ? 'rounded-tr-none' : 'rounded-tl-none') : ''}
        `}
      >
        {/* Message tail */}
        {showTail && (
          <div
            className={`
              absolute top-0 w-3 h-3
              ${isOwn 
                ? '-right-1.5 bg-chat-message-out-light dark:bg-chat-message-out-dark' 
                : '-left-1.5 bg-chat-message-in-light dark:bg-chat-message-in-dark'
              }
            `}
            style={{
              clipPath: isOwn 
                ? 'polygon(0 0, 100% 0, 0 100%)' 
                : 'polygon(0 0, 100% 0, 100% 100%)',
            }}
          />
        )}

        <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap break-words">
          {message.content}
        </p>

        <div className="flex items-center justify-end gap-1 mt-1 -mb-1">
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            {formatMessageTime(message.timestamp)}
          </span>
          {isOwn && <MessageStatusIcon status={message.status} size="sm" />}
        </div>
      </div>
    </div>
  );
});

MessageBubble.displayName = 'MessageBubble';
