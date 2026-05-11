import { memo, useMemo } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectAllChats, selectActiveChatId, setActiveChat } from '@/store/slices/chatSlice';
import { selectCurrentUser } from '@/store/slices/authSlice';
import { selectSearchQuery } from '@/store/slices/uiSlice';
import { ChatItem } from '../ChatItem';
import { ChatItemSkeleton } from '@/components/ui';
import type { RootState } from '@/store';

export const ChatList = memo(() => {
  const dispatch = useAppDispatch();
  const chats = useAppSelector(selectAllChats);
  const activeChatId = useAppSelector(selectActiveChatId);
  const currentUser = useAppSelector(selectCurrentUser);
  const searchQuery = useAppSelector(selectSearchQuery);
  const users = useAppSelector((state: RootState) => state.auth.users.byId);
  const isLoading = useAppSelector((state: RootState) => state.chats.isLoading);

  const filteredChats = useMemo(() => {
    if (!searchQuery.trim()) return chats;

    const query = searchQuery.toLowerCase();
    return chats.filter((chat) => {
      if (chat.isGroup) {
        return chat.groupName?.toLowerCase().includes(query);
      }
      const otherUserId = chat.participants.find((id) => id !== currentUser?.id);
      const otherUser = otherUserId ? users[otherUserId] : null;
      return otherUser?.name.toLowerCase().includes(query);
    });
  }, [chats, searchQuery, currentUser, users]);

  const handleChatClick = (chatId: string) => {
    dispatch(setActiveChat(chatId));
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto">
        {[...Array(6)].map((_, i) => (
          <ChatItemSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (filteredChats.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <p className="text-gray-500 dark:text-gray-400 text-center">
          {searchQuery ? 'No chats found' : 'No conversations yet'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {filteredChats.map((chat) => {
        const otherUserId = chat.participants.find((id) => id !== currentUser?.id);
        const otherUser = otherUserId ? users[otherUserId] : null;

        return (
          <ChatItem
            key={chat.id}
            chat={chat}
            otherUser={otherUser!}
            currentUserId={currentUser?.id || ''}
            isActive={chat.id === activeChatId}
            onClick={() => handleChatClick(chat.id)}
          />
        );
      })}
    </div>
  );
});

ChatList.displayName = 'ChatList';
