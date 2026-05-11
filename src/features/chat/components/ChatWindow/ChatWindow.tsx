import { memo, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectActiveChat } from '@/store/slices/chatSlice';
import { selectCurrentUser } from '@/store/slices/authSlice';
import { selectIsSummaryModalOpen, setSummaryModalOpen } from '@/store/slices/uiSlice';
import { selectSummary, selectSummarizing, selectAIError, clearSummary, selectAILoading } from '@/store/slices/aiSlice';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { MessageInput } from '../MessageInput';
import { SummaryModal, TypingIndicator } from '@/components/ui';
import { AI_ASSISTANT_CHAT_ID } from '@/types';

export const ChatWindow = memo(() => {
  const dispatch = useAppDispatch();
  const activeChat = useAppSelector(selectActiveChat);
  const currentUser = useAppSelector(selectCurrentUser);
  const isSummaryModalOpen = useAppSelector(selectIsSummaryModalOpen);
  const summary = useAppSelector(selectSummary);
  const isSummarizing = useAppSelector(selectSummarizing);
  const aiError = useAppSelector(selectAIError);
  const aiLoading = useAppSelector(selectAILoading);

  const isAIChat = activeChat?.id === AI_ASSISTANT_CHAT_ID;

  const handleCloseSummaryModal = useCallback(() => {
    dispatch(setSummaryModalOpen(false));
    dispatch(clearSummary());
  }, [dispatch]);

  if (!activeChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-chat-bg-light dark:bg-chat-bg-dark">
        <div className="text-center max-w-md p-8">
          <div className="w-64 h-64 mx-auto mb-6">
            <svg viewBox="0 0 303 172" className="w-full h-full text-gray-300 dark:text-gray-600">
              <path
                fill="currentColor"
                d="M229.565 160.229c32.647-25.779 50.892-59.112 50.892-95.084C280.457 29.176 217.909 0 142.129 0 66.349 0 3.801 29.176 3.801 65.145c0 35.972 18.245 69.305 50.892 95.084l-28.453 29.5c-2.09 2.167-2.635 5.385-1.37 8.087 1.265 2.701 3.946 4.42 6.934 4.42h185.593c2.988 0 5.669-1.719 6.934-4.42 1.265-2.702.72-5.92-1.37-8.087l-28.453-29.5z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-light text-gray-700 dark:text-gray-300 mb-2">
            WhatsApp Web
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Select a chat to start messaging
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader chat={activeChat} currentUserId={currentUser?.id || ''} />
      <MessageList chatId={activeChat.id} />
      {isAIChat && aiLoading && (
        <div className="px-4 bg-chat-bg-light dark:bg-chat-bg-dark">
          <TypingIndicator isVisible={true} senderName="AI Assistant" />
        </div>
      )}
      <MessageInput chatId={activeChat.id} />

      <SummaryModal
        isOpen={isSummaryModalOpen}
        onClose={handleCloseSummaryModal}
        summary={summary}
        isLoading={isSummarizing}
        error={aiError}
      />
    </div>
  );
});

ChatWindow.displayName = 'ChatWindow';
