import { memo, useMemo } from 'react';
import { Avatar } from '@/components/ui';
import { formatChatTime, truncateText } from '@/utils';
import type { Chat, User } from '@/types';
import { AI_ASSISTANT_CHAT_ID } from '@/types';
import { MessageStatusIcon } from '../MessageBubble/MessageStatusIcon';

interface ChatItemProps {
  chat: Chat;
  otherUser: User;
  currentUserId: string;
  isActive: boolean;
  onClick: () => void;
}

export const ChatItem = memo(
  ({ chat, otherUser, currentUserId, isActive, onClick }: ChatItemProps) => {
    const isAIChat = chat.id === AI_ASSISTANT_CHAT_ID;
    const displayName = chat.isGroup ? chat.groupName : otherUser?.name || 'Unknown';
    const avatarSrc = chat.isGroup ? chat.groupAvatar : otherUser?.avatar;

    const lastMessagePreview = useMemo(() => {
      if (!chat.lastMessage) return 'No messages yet';

      const isOwnMessage = chat.lastMessage.senderId === currentUserId;
      const prefix = isOwnMessage ? 'You: ' : '';
      return prefix + truncateText(chat.lastMessage.content, 35);
    }, [chat.lastMessage, currentUserId]);

    return (
      <div
        onClick={onClick}
        className={`
          flex items-center gap-3 px-3 py-3 cursor-pointer
          transition-colors duration-150
          ${isActive 
            ? 'bg-chat-hover-light dark:bg-chat-hover-dark' 
            : 'hover:bg-gray-100 dark:hover:bg-chat-hover-dark'
          }
        `}
      >
        <Avatar
          src={avatarSrc}
          name={displayName}
          size="md"
          isOnline={!chat.isGroup && otherUser?.isOnline}
          showOnlineIndicator={!chat.isGroup}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-medium text-gray-900 dark:text-white truncate">
                {displayName}
              </span>
              {isAIChat && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-md flex-shrink-0">
                  AI
                </span>
              )}
            </div>
            {chat.lastMessage && (
              <span className={`
                text-xs flex-shrink-0 ml-2
                ${chat.unreadCount > 0 
                  ? 'text-whatsapp-green font-medium' 
                  : 'text-gray-500 dark:text-gray-400'
                }
              `}>
                {formatChatTime(chat.lastMessage.timestamp)}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 min-w-0 flex-1">
              {chat.lastMessage?.senderId === currentUserId && (
                <MessageStatusIcon status={chat.lastMessage.status} size="sm" />
              )}
              <span className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {lastMessagePreview}
              </span>
            </div>

            {chat.unreadCount > 0 && (
              <span className="
                ml-2 px-2 py-0.5 text-xs font-medium
                bg-whatsapp-green text-white rounded-full
                min-w-[20px] text-center
              ">
                {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }
);

ChatItem.displayName = 'ChatItem';
