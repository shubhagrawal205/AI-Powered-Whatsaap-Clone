import { memo, useMemo, useCallback } from 'react';
import { Avatar, Button } from '@/components/ui';
import { formatLastSeen } from '@/utils';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectActiveChat, selectTypingUsers } from '@/store/slices/chatSlice';
import { selectMessagesByChatId } from '@/store/slices/messageSlice';
import { setSummaryModalOpen } from '@/store/slices/uiSlice';
import { summarizeChat, selectSummarizing } from '@/store/slices/aiSlice';
import type { RootState } from '@/store';
import type { User, Chat } from '@/types';
import { AI_ASSISTANT_CHAT_ID } from '@/types';

interface ChatHeaderProps {
  chat: Chat;
  currentUserId: string;
}

export const ChatHeader = memo(({ chat, currentUserId }: ChatHeaderProps) => {
  const dispatch = useAppDispatch();
  const users = useAppSelector((state: RootState) => state.auth.users.byId);
  const typingUsers = useAppSelector((state) => selectTypingUsers(state, chat.id));
  const messages = useAppSelector((state) => selectMessagesByChatId(state, chat.id));
  const isSummarizing = useAppSelector(selectSummarizing);

  const isAIChat = chat.id === AI_ASSISTANT_CHAT_ID;
  const canSummarize = !isAIChat && messages.length >= 3;

  const otherUser = useMemo((): User | null => {
    if (chat.isGroup) return null;
    const otherUserId = chat.participants.find((id) => id !== currentUserId);
    return otherUserId ? users[otherUserId] : null;
  }, [chat, currentUserId, users]);

  const displayName = chat.isGroup ? chat.groupName : otherUser?.name || 'Unknown';
  const avatarSrc = chat.isGroup ? chat.groupAvatar : otherUser?.avatar;

  const statusText = useMemo(() => {
    if (typingUsers.length > 0) {
      return 'typing...';
    }
    if (isAIChat) {
      return 'Always online';
    }
    if (chat.isGroup) {
      const participantNames = chat.participants
        .filter((id) => id !== currentUserId)
        .map((id) => users[id]?.name || 'Unknown')
        .slice(0, 3);
      const remaining = chat.participants.length - participantNames.length - 1;
      return remaining > 0
        ? `${participantNames.join(', ')} and ${remaining} others`
        : participantNames.join(', ');
    }
    if (otherUser) {
      return formatLastSeen(otherUser.lastSeen, otherUser.isOnline);
    }
    return '';
  }, [typingUsers, chat, currentUserId, users, otherUser, isAIChat]);

  const handleSummarize = useCallback(() => {
    if (messages.length < 3) return;

    const messagesToSummarize = messages.slice(-20).map((m) => ({
      content: m.content,
      senderId: m.senderId,
      timestamp: m.timestamp,
    }));

    dispatch(summarizeChat(messagesToSummarize));
    dispatch(setSummaryModalOpen(true));
  }, [dispatch, messages]);

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-chat-header-light dark:bg-chat-header-dark border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <Avatar
          src={avatarSrc}
          name={displayName}
          size="md"
          isOnline={!chat.isGroup && otherUser?.isOnline}
          showOnlineIndicator={!chat.isGroup}
        />
        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white">{displayName}</h2>
          <p className={`text-sm ${typingUsers.length > 0 ? 'text-whatsapp-green' : 'text-gray-500 dark:text-gray-400'}`}>
            {statusText}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {canSummarize && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Summarize chat"
            title="Summarize conversation"
            onClick={handleSummarize}
            disabled={isSummarizing}
          >
            {isSummarizing ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            )}
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label="Search">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </Button>
        <Button variant="ghost" size="icon" aria-label="More options">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
});

ChatHeader.displayName = 'ChatHeader';
