import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import { aiService, type AIMessage } from '@/services/aiService';

interface AIState {
  isLoading: boolean;
  isSuggestingReplies: boolean;
  isSummarizing: boolean;
  suggestions: string[];
  summary: string | null;
  error: string | null;
  conversationHistory: AIMessage[];
}

const initialState: AIState = {
  isLoading: false,
  isSuggestingReplies: false,
  isSummarizing: false,
  suggestions: [],
  summary: null,
  error: null,
  conversationHistory: [],
};

export const sendAIMessage = createAsyncThunk(
  'ai/sendMessage',
  async (
    { message, chatId }: { message: string; chatId: string },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState;
      const history = state.ai.conversationHistory;
      const response = await aiService.chat(message, history);
      return { userMessage: message, aiResponse: response, chatId };
    } catch (error) {
      const err = error as Error;
      return rejectWithValue(err.message || 'Failed to get AI response');
    }
  }
);

export const fetchSuggestions = createAsyncThunk(
  'ai/fetchSuggestions',
  async (
    {
      messages,
      currentUserId,
    }: {
      messages: Array<{ content: string; senderId: string }>;
      currentUserId: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const suggestions = await aiService.suggestReplies(messages, currentUserId);
      return suggestions;
    } catch (error) {
      const err = error as Error;
      return rejectWithValue(err.message || 'Failed to fetch suggestions');
    }
  }
);

export const summarizeChat = createAsyncThunk(
  'ai/summarize',
  async (
    messages: Array<{ content: string; senderId: string; timestamp?: string }>,
    { rejectWithValue }
  ) => {
    try {
      const summary = await aiService.summarize(messages);
      return summary;
    } catch (error) {
      const err = error as Error;
      return rejectWithValue(err.message || 'Failed to summarize chat');
    }
  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    clearSuggestions: (state) => {
      state.suggestions = [];
    },
    clearSummary: (state) => {
      state.summary = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetConversationHistory: (state) => {
      state.conversationHistory = [];
    },
    addToConversationHistory: (state, action: PayloadAction<AIMessage>) => {
      state.conversationHistory.push(action.payload);
      // Keep only last 20 messages for context
      if (state.conversationHistory.length > 20) {
        state.conversationHistory = state.conversationHistory.slice(-20);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Send AI Message
      .addCase(sendAIMessage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendAIMessage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversationHistory.push(
          { role: 'user', content: action.payload.userMessage },
          { role: 'assistant', content: action.payload.aiResponse }
        );
        // Keep only last 20 messages
        if (state.conversationHistory.length > 20) {
          state.conversationHistory = state.conversationHistory.slice(-20);
        }
      })
      .addCase(sendAIMessage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch Suggestions
      .addCase(fetchSuggestions.pending, (state) => {
        state.isSuggestingReplies = true;
        state.error = null;
      })
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        state.isSuggestingReplies = false;
        state.suggestions = action.payload;
      })
      .addCase(fetchSuggestions.rejected, (state, action) => {
        state.isSuggestingReplies = false;
        state.error = action.payload as string;
      })

      // Summarize Chat
      .addCase(summarizeChat.pending, (state) => {
        state.isSummarizing = true;
        state.error = null;
      })
      .addCase(summarizeChat.fulfilled, (state, action) => {
        state.isSummarizing = false;
        state.summary = action.payload;
      })
      .addCase(summarizeChat.rejected, (state, action) => {
        state.isSummarizing = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearSuggestions,
  clearSummary,
  clearError,
  resetConversationHistory,
  addToConversationHistory,
} = aiSlice.actions;

// Selectors
export const selectAILoading = (state: RootState) => state.ai.isLoading;
export const selectSuggestionsLoading = (state: RootState) => state.ai.isSuggestingReplies;
export const selectSummarizing = (state: RootState) => state.ai.isSummarizing;
export const selectSuggestions = (state: RootState) => state.ai.suggestions;
export const selectSummary = (state: RootState) => state.ai.summary;
export const selectAIError = (state: RootState) => state.ai.error;
export const selectConversationHistory = (state: RootState) => state.ai.conversationHistory;

export default aiSlice.reducer;
