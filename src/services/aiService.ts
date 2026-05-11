const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatMessage {
  content: string;
  senderId: string;
  timestamp?: string;
}

interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface ChatResponse {
  message: string;
}

interface SuggestResponse {
  suggestions: string[];
}

interface SummarizeResponse {
  summary: string;
}

class AIServiceError extends Error {
  constructor(
    message: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data: APIResponse<T> = await response.json();

  if (!response.ok || !data.success) {
    throw new AIServiceError(
      data.error || 'An error occurred',
      response.status
    );
  }

  return data.data as T;
}

export const aiService = {
  async chat(
    message: string,
    conversationHistory: AIMessage[] = []
  ): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, conversationHistory }),
    });

    const data = await handleResponse<ChatResponse>(response);
    return data.message;
  },

  async suggestReplies(
    messages: ChatMessage[],
    currentUserId: string
  ): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/api/ai/suggest-replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, currentUserId }),
    });

    const data = await handleResponse<SuggestResponse>(response);
    return data.suggestions;
  },

  async summarize(messages: ChatMessage[]): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/api/ai/summarize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });

    const data = await handleResponse<SummarizeResponse>(response);
    return data.summary;
  },
};

export type { AIMessage, ChatMessage, AIServiceError };
