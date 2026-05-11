import { Request, Response, NextFunction } from 'express';

interface ValidationError extends Error {
  statusCode: number;
}

const createValidationError = (message: string): ValidationError => {
  const error = new Error(message) as ValidationError;
  error.statusCode = 400;
  return error;
};

export const validateChatRequest = (req: Request, _res: Response, next: NextFunction) => {
  const { message, conversationHistory } = req.body;

  if (!message || typeof message !== 'string') {
    return next(createValidationError('Message is required and must be a string'));
  }

  if (message.trim().length === 0) {
    return next(createValidationError('Message cannot be empty'));
  }

  if (message.length > 2000) {
    return next(createValidationError('Message exceeds maximum length of 2000 characters'));
  }

  if (conversationHistory !== undefined) {
    if (!Array.isArray(conversationHistory)) {
      return next(createValidationError('Conversation history must be an array'));
    }

    for (const msg of conversationHistory) {
      if (!msg.role || !['user', 'assistant'].includes(msg.role)) {
        return next(createValidationError('Each message must have a valid role'));
      }
      if (!msg.content || typeof msg.content !== 'string') {
        return next(createValidationError('Each message must have content'));
      }
    }
  }

  next();
};

export const validateSuggestRequest = (req: Request, _res: Response, next: NextFunction) => {
  const { messages, currentUserId } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return next(createValidationError('Messages array is required'));
  }

  if (messages.length === 0) {
    return next(createValidationError('Messages array cannot be empty'));
  }

  if (!currentUserId || typeof currentUserId !== 'string') {
    return next(createValidationError('Current user ID is required'));
  }

  for (const msg of messages) {
    if (!msg.content || typeof msg.content !== 'string') {
      return next(createValidationError('Each message must have content'));
    }
    if (!msg.senderId || typeof msg.senderId !== 'string') {
      return next(createValidationError('Each message must have a sender ID'));
    }
  }

  next();
};

export const validateSummarizeRequest = (req: Request, _res: Response, next: NextFunction) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return next(createValidationError('Messages array is required'));
  }

  if (messages.length < 3) {
    return next(createValidationError('At least 3 messages are required for summarization'));
  }

  for (const msg of messages) {
    if (!msg.content || typeof msg.content !== 'string') {
      return next(createValidationError('Each message must have content'));
    }
    if (!msg.senderId || typeof msg.senderId !== 'string') {
      return next(createValidationError('Each message must have a sender ID'));
    }
  }

  next();
};
