import type { Message, MessageStatus } from '@/types';

type MessageHandler = (message: Message) => void;
type TypingHandler = (data: { chatId: string; userId: string; isTyping: boolean }) => void;
type StatusHandler = (data: { messageId: string; status: MessageStatus }) => void;

interface WebSocketHandlers {
  onMessage?: MessageHandler;
  onTyping?: TypingHandler;
  onStatusUpdate?: StatusHandler;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

/**
 * Mock WebSocket service that simulates real-time messaging.
 * In production, this would connect to an actual WebSocket server.
 */
class MockWebSocketService {
  private handlers: WebSocketHandlers = {};
  private isConnected = false;
  private typingTimeouts: Map<string, NodeJS.Timeout> = new Map();
  private autoReplyEnabled = true;

  connect(handlers: WebSocketHandlers): void {
    this.handlers = handlers;
    
    // Simulate connection delay
    setTimeout(() => {
      this.isConnected = true;
      this.handlers.onConnect?.();
    }, 500);
  }

  disconnect(): void {
    this.isConnected = false;
    this.typingTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.typingTimeouts.clear();
    this.handlers.onDisconnect?.();
  }

  sendMessage(message: Omit<Message, 'id' | 'timestamp' | 'status'>): void {
    if (!this.isConnected) return;

    // Simulate message being sent
    const sentMessage: Message = {
      ...message,
      id: `msg-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'sending',
    };

    // Status progression: sending -> sent -> delivered -> seen
    setTimeout(() => {
      this.handlers.onStatusUpdate?.({ messageId: sentMessage.id, status: 'sent' });
    }, 200);

    setTimeout(() => {
      this.handlers.onStatusUpdate?.({ messageId: sentMessage.id, status: 'delivered' });
    }, 800);

    setTimeout(() => {
      this.handlers.onStatusUpdate?.({ messageId: sentMessage.id, status: 'seen' });
    }, 2000);

    // Simulate auto-reply from the other user
    if (this.autoReplyEnabled) {
      this.simulateAutoReply(message.chatId, message.senderId);
    }
  }

  sendTypingIndicator(chatId: string, userId: string, isTyping: boolean): void {
    if (!this.isConnected) return;
    this.handlers.onTyping?.({ chatId, userId, isTyping });
  }

  private simulateAutoReply(chatId: string, currentUserId: string): void {
    const replyDelay = 2000 + Math.random() * 3000;
    
    // Show typing indicator
    setTimeout(() => {
      this.handlers.onTyping?.({
        chatId,
        userId: 'other-user',
        isTyping: true,
      });
    }, replyDelay - 1500);

    // Send the reply
    setTimeout(() => {
      this.handlers.onTyping?.({
        chatId,
        userId: 'other-user',
        isTyping: false,
      });

      const replies = [
        'Got it! 👍',
        'Thanks for letting me know!',
        'Sounds good!',
        "I'll check and get back to you.",
        'Perfect!',
        '👌',
        'Okay, noted.',
        'Sure thing!',
        "That's great news!",
        'Let me think about it...',
      ];

      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      const replyMessage: Message = {
        id: `msg-${Date.now()}`,
        chatId,
        senderId: currentUserId === 'user-1' ? 'user-2' : 'user-1',
        content: randomReply,
        timestamp: new Date().toISOString(),
        status: 'delivered',
        type: 'text',
      };

      this.handlers.onMessage?.(replyMessage);
    }, replyDelay);
  }

  setAutoReply(enabled: boolean): void {
    this.autoReplyEnabled = enabled;
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

export const websocketService = new MockWebSocketService();
