import { memo, useMemo, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectMessagesByChatId, fetchMessages, selectMessagesLoading } from '@/store/slices/messageSlice';
import { selectCurrentUser } from '@/store/slices/authSlice';
import { MessageBubble } from '../MessageBubble';
import { MessageSkeleton } from '@/components/ui';
import { useAutoScroll } from '@/hooks';
import { formatMessageDate } from '@/utils';
import { parseISO, isSameDay } from 'date-fns';

interface MessageListProps {
  chatId: string;
}

export const MessageList = memo(({ chatId }: MessageListProps) => {
  const dispatch = useAppDispatch();
  const messages = useAppSelector((state) => selectMessagesByChatId(state, chatId));
  const currentUser = useAppSelector(selectCurrentUser);
  const isLoading = useAppSelector(selectMessagesLoading);

  const { containerRef, scrollToBottom } = useAutoScroll<HTMLDivElement>({
    dependency: messages.length,
    behavior: 'smooth',
  });

  useEffect(() => {
    dispatch(fetchMessages(chatId));
  }, [chatId, dispatch]);

  useEffect(() => {
    scrollToBottom();
  }, [chatId, scrollToBottom]);

  const messagesWithDates = useMemo(() => {
    const result: Array<{ type: 'date' | 'message'; data: string | typeof messages[0] }> = [];
    let lastDate: Date | null = null;

    messages.forEach((message) => {
      const messageDate = parseISO(message.timestamp);
      
      if (!lastDate || !isSameDay(lastDate, messageDate)) {
        result.push({ type: 'date', data: message.timestamp });
        lastDate = messageDate;
      }
      
      result.push({ type: 'message', data: message });
    });

    return result;
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {[...Array(5)].map((_, i) => (
          <MessageSkeleton key={i} isOutgoing={i % 2 === 0} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-2 bg-chat-bg-light dark:bg-chat-bg-dark"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }}
    >
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center p-6 bg-white dark:bg-chat-sidebar-dark rounded-lg shadow-sm">
            <p className="text-gray-500 dark:text-gray-400">
              No messages yet. Start the conversation!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {messagesWithDates.map((item, index) => {
            if (item.type === 'date') {
              return (
                <div key={`date-${item.data}`} className="flex justify-center my-3">
                  <span className="px-3 py-1 text-xs bg-white dark:bg-chat-sidebar-dark text-gray-500 dark:text-gray-400 rounded-lg shadow-sm">
                    {formatMessageDate(item.data as string)}
                  </span>
                </div>
              );
            }

            const message = item.data as typeof messages[0];
            const isOwn = message.senderId === currentUser?.id;
            
            // Check if previous message is from the same sender
            const prevItem = messagesWithDates[index - 1];
            const showTail = 
              prevItem?.type === 'date' || 
              (prevItem?.type === 'message' && (prevItem.data as typeof messages[0]).senderId !== message.senderId);

            return (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={isOwn}
                showTail={showTail}
              />
            );
          })}
        </div>
      )}
    </div>
  );
});

MessageList.displayName = 'MessageList';
