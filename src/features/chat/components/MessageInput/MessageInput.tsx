import { memo, useState, useCallback, useRef, useEffect, useMemo } from 'react';
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectTheme, setEmojiPickerOpen, selectIsEmojiPickerOpen } from '@/store/slices/uiSlice';
import { sendMessage, addMessage, updateMessageStatus } from '@/store/slices/messageSlice';
import { updateLastMessage } from '@/store/slices/chatSlice';
import { selectCurrentUser } from '@/store/slices/authSlice';
import {
  sendAIMessage,
  fetchSuggestions,
  clearSuggestions,
  selectAILoading,
  selectSuggestions,
  selectSuggestionsLoading,
} from '@/store/slices/aiSlice';
import { selectMessagesByChatId } from '@/store/slices/messageSlice';
import { useClickOutside, useWebSocket } from '@/hooks';
import { SuggestionChips } from '@/components/ui';
import { AI_ASSISTANT_CHAT_ID, AI_ASSISTANT_USER_ID } from '@/types';
import type { Message } from '@/types';

interface MessageInputProps {
  chatId: string;
}

export const MessageInput = memo(({ chatId }: MessageInputProps) => {
  const dispatch = useAppDispatch();
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const theme = useAppSelector(selectTheme);
  const isEmojiPickerOpen = useAppSelector(selectIsEmojiPickerOpen);
  const currentUser = useAppSelector(selectCurrentUser);
  const messages = useAppSelector((state) => selectMessagesByChatId(state, chatId));
  const aiLoading = useAppSelector(selectAILoading);
  const suggestions = useAppSelector(selectSuggestions);
  const suggestionsLoading = useAppSelector(selectSuggestionsLoading);
  const { sendMessage: wsSendMessage } = useWebSocket();

  const isAIChat = chatId === AI_ASSISTANT_CHAT_ID;

  const emojiPickerRef = useClickOutside<HTMLDivElement>(
    () => dispatch(setEmojiPickerOpen(false)),
    isEmojiPickerOpen
  );

  // Check if we should show suggestions (not AI chat, has messages)
  const canShowSuggestions = useMemo(() => {
    return !isAIChat && messages.length > 0;
  }, [isAIChat, messages.length]);

  const handleSubmit = useCallback(async () => {
    if (!message.trim() || !currentUser) return;

    const trimmedMessage = message.trim();
    setMessage('');

    if (isAIChat) {
      // Create user message for AI chat
      const userMessageId = `msg-${Date.now()}`;
      const userMessage: Message = {
        id: userMessageId,
        chatId,
        senderId: currentUser.id,
        content: trimmedMessage,
        timestamp: new Date().toISOString(),
        status: 'sent',
        type: 'text',
      };

      dispatch(addMessage(userMessage));
      dispatch(updateLastMessage({ chatId, message: userMessage }));

      // Simulate status progression for user message
      setTimeout(() => {
        dispatch(updateMessageStatus({ messageId: userMessageId, status: 'delivered' }));
      }, 500);
      setTimeout(() => {
        dispatch(updateMessageStatus({ messageId: userMessageId, status: 'seen' }));
      }, 1000);

      // Send to AI and get response
      const result = await dispatch(sendAIMessage({ message: trimmedMessage, chatId }));

      if (sendAIMessage.fulfilled.match(result)) {
        const aiResponse: Message = {
          id: `msg-ai-${Date.now()}`,
          chatId,
          senderId: AI_ASSISTANT_USER_ID,
          content: result.payload.aiResponse,
          timestamp: new Date().toISOString(),
          status: 'seen',
          type: 'text',
        };
        dispatch(addMessage(aiResponse));
        dispatch(updateLastMessage({ chatId, message: aiResponse }));
      }
    } else {
      // Regular chat message
      const messageData = {
        chatId,
        senderId: currentUser.id,
        content: trimmedMessage,
        type: 'text' as const,
      };

      const result = await dispatch(sendMessage(messageData));

      if (sendMessage.fulfilled.match(result)) {
        const newMessage = result.payload as Message;
        dispatch(updateLastMessage({ chatId, message: newMessage }));
        wsSendMessage(messageData);
      }
    }

    // Clear suggestions after sending
    dispatch(clearSuggestions());
    inputRef.current?.focus();
  }, [message, chatId, currentUser, dispatch, wsSendMessage, isAIChat]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const handleEmojiClick = useCallback(
    (emojiData: EmojiClickData) => {
      setMessage((prev) => prev + emojiData.emoji);
      inputRef.current?.focus();
    },
    []
  );

  const toggleEmojiPicker = useCallback(() => {
    dispatch(setEmojiPickerOpen(!isEmojiPickerOpen));
  }, [dispatch, isEmojiPickerOpen]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 150)}px`;
    }
  }, [message]);

  // Clear suggestions when changing chats
  useEffect(() => {
    dispatch(clearSuggestions());
  }, [chatId, dispatch]);

  const handleSuggestReplies = useCallback(() => {
    if (!currentUser || messages.length === 0) return;

    const recentMessages = messages.slice(-10).map((m) => ({
      content: m.content,
      senderId: m.senderId,
    }));

    dispatch(fetchSuggestions({ messages: recentMessages, currentUserId: currentUser.id }));
  }, [dispatch, currentUser, messages]);

  const handleSuggestionSelect = useCallback((suggestion: string) => {
    setMessage(suggestion);
    dispatch(clearSuggestions());
    inputRef.current?.focus();
  }, [dispatch]);

  return (
    <div className="relative px-4 py-3 bg-chat-header-light dark:bg-chat-header-dark border-t border-gray-200 dark:border-gray-700">
      {/* Emoji Picker */}
      {isEmojiPickerOpen && (
        <div ref={emojiPickerRef} className="absolute bottom-full left-4 mb-2 z-10">
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            theme={theme === 'dark' ? Theme.DARK : Theme.LIGHT}
            width={350}
            height={400}
            searchPlaceHolder="Search emoji..."
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      {/* Suggestion Chips */}
      {(suggestions.length > 0 || suggestionsLoading) && (
        <div className="mb-3">
          <SuggestionChips
            suggestions={suggestions}
            onSelect={handleSuggestionSelect}
            isLoading={suggestionsLoading}
          />
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* Emoji Button */}
        <button
          onClick={toggleEmojiPicker}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-chat-hover-dark transition-colors"
          aria-label="Open emoji picker"
        >
          <svg
            className="w-6 h-6 text-gray-500 dark:text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>

        {/* Attachment Button */}
        <button
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-chat-hover-dark transition-colors"
          aria-label="Attach file"
        >
          <svg
            className="w-6 h-6 text-gray-500 dark:text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
            />
          </svg>
        </button>

        {/* Smart Reply Suggestion Button (only for non-AI chats) */}
        {canShowSuggestions && (
          <button
            onClick={handleSuggestReplies}
            disabled={suggestionsLoading}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-chat-hover-dark transition-colors group"
            aria-label="Get smart reply suggestions"
            title="Suggest Replies"
          >
            <svg
              className={`w-6 h-6 ${suggestionsLoading ? 'animate-spin text-whatsapp-green' : 'text-gray-500 dark:text-gray-400 group-hover:text-whatsapp-green'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
          </button>
        )}

        {/* Input */}
        <div className="flex-1">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isAIChat ? 'Ask AI anything...' : 'Type a message'}
            rows={1}
            disabled={aiLoading}
            className="
              w-full px-4 py-2 rounded-lg resize-none
              bg-white dark:bg-chat-input-dark
              text-gray-900 dark:text-white
              placeholder-gray-500 dark:placeholder-gray-400
              focus:outline-none
              max-h-[150px]
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          />
        </div>

        {/* Send/Voice Button */}
        <button
          onClick={handleSubmit}
          disabled={!message.trim() || aiLoading}
          className={`
            p-2 rounded-full transition-colors
            ${message.trim() && !aiLoading
              ? 'bg-whatsapp-green hover:bg-whatsapp-dark-green text-white'
              : 'hover:bg-gray-200 dark:hover:bg-chat-hover-dark text-gray-500 dark:text-gray-400'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
          aria-label={message.trim() ? 'Send message' : 'Record voice message'}
        >
          {aiLoading ? (
            <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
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
          ) : message.trim() ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
});

MessageInput.displayName = 'MessageInput';
