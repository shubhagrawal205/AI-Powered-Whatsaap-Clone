import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Chat, NormalizedChats, Message } from '@/types';
import type { RootState } from '../index';
import { mockChats } from '@/services/mockData';

interface ChatState {
  chats: NormalizedChats;
  activeChatId: string | null;
  isLoading: boolean;
  error: string | null;
  typingUsers: Record<string, string[]>; // chatId -> userIds who are typing
}

const initialState: ChatState = {
  chats: {
    byId: {},
    allIds: [],
  },
  activeChatId: null,
  isLoading: false,
  error: null,
  typingUsers: {},
};

export const fetchChats = createAsyncThunk('chats/fetchChats', async (_, { rejectWithValue }) => {
  try {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockChats;
  } catch (error) {
    return rejectWithValue('Failed to fetch chats');
  }
});

const chatSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    setActiveChat: (state, action: PayloadAction<string | null>) => {
      state.activeChatId = action.payload;
      // Reset unread count when opening a chat
      if (action.payload && state.chats.byId[action.payload]) {
        state.chats.byId[action.payload].unreadCount = 0;
      }
    },
    updateLastMessage: (state, action: PayloadAction<{ chatId: string; message: Message }>) => {
      const { chatId, message } = action.payload;
      if (state.chats.byId[chatId]) {
        state.chats.byId[chatId].lastMessage = message;
        state.chats.byId[chatId].updatedAt = message.timestamp;
      }
    },
    incrementUnreadCount: (state, action: PayloadAction<string>) => {
      const chatId = action.payload;
      if (state.chats.byId[chatId] && chatId !== state.activeChatId) {
        state.chats.byId[chatId].unreadCount += 1;
      }
    },
    setTypingUser: (
      state,
      action: PayloadAction<{ chatId: string; userId: string; isTyping: boolean }>
    ) => {
      const { chatId, userId, isTyping } = action.payload;
      if (!state.typingUsers[chatId]) {
        state.typingUsers[chatId] = [];
      }
      if (isTyping && !state.typingUsers[chatId].includes(userId)) {
        state.typingUsers[chatId].push(userId);
      } else if (!isTyping) {
        state.typingUsers[chatId] = state.typingUsers[chatId].filter((id) => id !== userId);
      }
    },
    addChat: (state, action: PayloadAction<Chat>) => {
      const chat = action.payload;
      state.chats.byId[chat.id] = chat;
      if (!state.chats.allIds.includes(chat.id)) {
        state.chats.allIds.unshift(chat.id);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.isLoading = false;
        // Normalize chats
        state.chats.byId = action.payload.reduce(
          (acc, chat) => {
            acc[chat.id] = chat;
            return acc;
          },
          {} as Record<string, Chat>
        );
        state.chats.allIds = action.payload.map((c) => c.id);
      })
      .addCase(fetchChats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setActiveChat, updateLastMessage, incrementUnreadCount, setTypingUser, addChat } =
  chatSlice.actions;

// Selectors
export const selectAllChats = (state: RootState) =>
  state.chats.chats.allIds
    .map((id) => state.chats.chats.byId[id])
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

export const selectChatById = (state: RootState, chatId: string) => state.chats.chats.byId[chatId];

export const selectActiveChat = (state: RootState) =>
  state.chats.activeChatId ? state.chats.chats.byId[state.chats.activeChatId] : null;

export const selectActiveChatId = (state: RootState) => state.chats.activeChatId;

export const selectTypingUsers = (state: RootState, chatId: string) =>
  state.chats.typingUsers[chatId] || [];

export const selectChatsLoading = (state: RootState) => state.chats.isLoading;

export default chatSlice.reducer;
