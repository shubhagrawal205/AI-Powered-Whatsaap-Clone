import { useEffect, useCallback, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addMessage, updateMessageStatus } from '@/store/slices/messageSlice';
import { setTypingUser, updateLastMessage, incrementUnreadCount } from '@/store/slices/chatSlice';
import { selectActiveChatId } from '@/store/slices/chatSlice';
import { websocketService } from '@/services/websocket';
import type { Message, MessageStatus } from '@/types';

/**
 * Hook to manage WebSocket connection and handle real-time messaging events.
 * Automatically connects on mount and cleans up on unmount.
 */
export function useWebSocket() {
  const dispatch = useAppDispatch();
  const activeChatId = useAppSelector(selectActiveChatId);
  const activeChatIdRef = useRef(activeChatId);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  const handleMessage = useCallback(
    (message: Message) => {
      dispatch(addMessage(message));
      dispatch(updateLastMessage({ chatId: message.chatId, message }));

      // Increment unread if not in active chat
      if (message.chatId !== activeChatIdRef.current) {
        dispatch(incrementUnreadCount(message.chatId));
      }
    },
    [dispatch]
  );

  const handleTyping = useCallback(
    (data: { chatId: string; userId: string; isTyping: boolean }) => {
      dispatch(setTypingUser(data));
    },
    [dispatch]
  );

  const handleStatusUpdate = useCallback(
    (data: { messageId: string; status: MessageStatus }) => {
      dispatch(updateMessageStatus(data));
    },
    [dispatch]
  );

  useEffect(() => {
    websocketService.connect({
      onMessage: handleMessage,
      onTyping: handleTyping,
      onStatusUpdate: handleStatusUpdate,
      onConnect: () => console.log('WebSocket connected'),
      onDisconnect: () => console.log('WebSocket disconnected'),
    });

    return () => {
      websocketService.disconnect();
    };
  }, [handleMessage, handleTyping, handleStatusUpdate]);

  const sendMessage = useCallback((message: Omit<Message, 'id' | 'timestamp' | 'status'>) => {
    websocketService.sendMessage(message);
  }, []);

  const sendTyping = useCallback((chatId: string, userId: string, isTyping: boolean) => {
    websocketService.sendTypingIndicator(chatId, userId, isTyping);
  }, []);

  return { sendMessage, sendTyping };
}
