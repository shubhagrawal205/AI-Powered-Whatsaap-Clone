import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Message, NormalizedMessages, MessageStatus } from '@/types';
import type { RootState } from '../index';
import { mockMessages } from '@/services/mockData';

interface MessageState {
  messages: NormalizedMessages;
  isLoading: boolean;
  error: string | null;
  isSending: boolean;
}

const initialState: MessageState = {
  messages: {
    byId: {},
    allIds: [],
    byChatId: {},
  },
  isLoading: false,
  error: null,
  isSending: false,
};

export const fetchMessages = createAsyncThunk(
  'messages/fetchMessages',
  async (chatId: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const existingMessageIds = state.messages.messages.byChatId[chatId];
      
      // If we already have messages for this chat, don't refetch from mock
      // This preserves user-sent messages when switching chats
      if (existingMessageIds && existingMessageIds.length > 0) {
        return { chatId, messages: [], alreadyLoaded: true };
      }
      
      await new Promise((resolve) => setTimeout(resolve, 200));
      const chatMessages = mockMessages.filter((m) => m.chatId === chatId);
      return { chatId, messages: chatMessages, alreadyLoaded: false };
    } catch (error) {
      return rejectWithValue('Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'messages/sendMessage',
  async (message: Omit<Message, 'id' | 'timestamp' | 'status'>, { dispatch, rejectWithValue }) => {
    try {
      // Simulate sending delay
      await new Promise((resolve) => setTimeout(resolve, 100));
      const newMessage: Message = {
        ...message,
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        status: 'sent',
      };

      // Simulate status progression: sent → delivered → seen
      setTimeout(() => {
        dispatch(updateMessageStatus({ messageId: newMessage.id, status: 'delivered' }));
      }, 800);

      setTimeout(() => {
        dispatch(updateMessageStatus({ messageId: newMessage.id, status: 'seen' }));
      }, 2000);

      return newMessage;
    } catch (error) {
      return rejectWithValue('Failed to send message');
    }
  }
);

const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<Message>) => {
      const message = action.payload;
      state.messages.byId[message.id] = message;
      if (!state.messages.allIds.includes(message.id)) {
        state.messages.allIds.push(message.id);
      }
      if (!state.messages.byChatId[message.chatId]) {
        state.messages.byChatId[message.chatId] = [];
      }
      if (!state.messages.byChatId[message.chatId].includes(message.id)) {
        state.messages.byChatId[message.chatId].push(message.id);
      }
    },
    updateMessageStatus: (
      state,
      action: PayloadAction<{ messageId: string; status: MessageStatus }>
    ) => {
      const { messageId, status } = action.payload;
      if (state.messages.byId[messageId]) {
        state.messages.byId[messageId].status = status;
      }
    },
    markMessagesAsSeen: (state, action: PayloadAction<{ chatId: string; userId: string }>) => {
      const { chatId, userId } = action.payload;
      const messageIds = state.messages.byChatId[chatId] || [];
      messageIds.forEach((id) => {
        const message = state.messages.byId[id];
        if (message && message.senderId !== userId && message.status !== 'seen') {
          state.messages.byId[id].status = 'seen';
        }
      });
    },
    clearChatMessages: (state, action: PayloadAction<string>) => {
      const chatId = action.payload;
      const messageIds = state.messages.byChatId[chatId] || [];
      messageIds.forEach((id) => {
        delete state.messages.byId[id];
        state.messages.allIds = state.messages.allIds.filter((mid) => mid !== id);
      });
      delete state.messages.byChatId[chatId];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        const { chatId, messages, alreadyLoaded } = action.payload;
        
        // Skip if messages were already loaded (preserves user-sent messages)
        if (alreadyLoaded) {
          return;
        }
        
        messages.forEach((message) => {
          state.messages.byId[message.id] = message;
          if (!state.messages.allIds.includes(message.id)) {
            state.messages.allIds.push(message.id);
          }
        });
        state.messages.byChatId[chatId] = messages.map((m) => m.id);
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(sendMessage.pending, (state) => {
        state.isSending = true;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isSending = false;
        const message = action.payload;
        state.messages.byId[message.id] = message;
        state.messages.allIds.push(message.id);
        if (!state.messages.byChatId[message.chatId]) {
          state.messages.byChatId[message.chatId] = [];
        }
        state.messages.byChatId[message.chatId].push(message.id);
      })
      .addCase(sendMessage.rejected, (state) => {
        state.isSending = false;
      });
  },
});

export const { addMessage, updateMessageStatus, markMessagesAsSeen, clearChatMessages } =
  messageSlice.actions;

// Selectors
export const selectMessagesByChatId = (state: RootState, chatId: string) => {
  const messageIds = state.messages.messages.byChatId[chatId] || [];
  return messageIds
    .map((id) => state.messages.messages.byId[id])
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const selectMessageById = (state: RootState, messageId: string) =>
  state.messages.messages.byId[messageId];

export const selectMessagesLoading = (state: RootState) => state.messages.isLoading;

export const selectIsSending = (state: RootState) => state.messages.isSending;

export default messageSlice.reducer;
