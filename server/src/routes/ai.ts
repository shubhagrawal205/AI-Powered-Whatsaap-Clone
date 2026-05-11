import { Router, Request, Response, NextFunction } from 'express';
import { aiService } from '../services/aiService.js';
import { validateChatRequest, validateSuggestRequest, validateSummarizeRequest } from '../middleware/validators.js';

export const aiRouter = Router();

interface ChatRequest {
  message: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

interface SuggestRequest {
  messages: Array<{ content: string; senderId: string }>;
  currentUserId: string;
}

interface SummarizeRequest {
  messages: Array<{ content: string; senderId: string; timestamp: string }>;
}

// POST /api/ai/chat - Conversational AI
aiRouter.post('/chat', validateChatRequest, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, conversationHistory } = req.body as ChatRequest;
    const response = await aiService.chat(message, conversationHistory);
    res.json({ success: true, data: { message: response } });
  } catch (error) {
    next(error);
  }
});

// POST /api/ai/suggest-replies - Smart reply suggestions
aiRouter.post('/suggest-replies', validateSuggestRequest, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { messages, currentUserId } = req.body as SuggestRequest;
    const suggestions = await aiService.suggestReplies(messages, currentUserId);
    res.json({ success: true, data: { suggestions } });
  } catch (error) {
    next(error);
  }
});

// POST /api/ai/summarize - Chat summarization
aiRouter.post('/summarize', validateSummarizeRequest, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { messages } = req.body as SummarizeRequest;
    const summary = await aiService.summarize(messages);
    res.json({ success: true, data: { summary } });
  } catch (error) {
    next(error);
  }
});
