// Core domain types for the WhatsApp Clone application

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'seen';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: string;
  lastSeen: string;
  isOnline: boolean;
  isAI?: boolean;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  timestamp: string;
  status: MessageStatus;
  type: 'text' | 'image' | 'audio' | 'document';
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage: Message | null;
  unreadCount: number;
  isGroup: boolean;
  groupName?: string;
  groupAvatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NormalizedMessages {
  byId: Record<string, Message>;
  allIds: string[];
  byChatId: Record<string, string[]>;
}

export interface NormalizedChats {
  byId: Record<string, Chat>;
  allIds: string[];
}

export interface NormalizedUsers {
  byId: Record<string, User>;
  allIds: string[];
}

export interface TypingIndicator {
  chatId: string;
  userId: string;
  isTyping: boolean;
}

export type ThemeMode = 'light' | 'dark';

export interface UIState {
  theme: ThemeMode;
  isSidebarOpen: boolean;
  isProfileOpen: boolean;
  isSearchOpen: boolean;
  isEmojiPickerOpen: boolean;
  activeChatId: string | null;
  searchQuery: string;
  isSummaryModalOpen: boolean;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIState {
  isLoading: boolean;
  isSuggestingReplies: boolean;
  isSummarizing: boolean;
  suggestions: string[];
  summary: string | null;
  error: string | null;
  conversationHistory: AIMessage[];
}

export const AI_ASSISTANT_USER_ID = 'ai-assistant';
export const AI_ASSISTANT_CHAT_ID = 'chat-ai';
