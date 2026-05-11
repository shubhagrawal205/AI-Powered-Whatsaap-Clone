import { format, isToday, isYesterday, isThisWeek, parseISO } from 'date-fns';

/**
 * Format a timestamp for display in the chat list
 */
export const formatChatTime = (timestamp: string): string => {
  const date = parseISO(timestamp);

  if (isToday(date)) {
    return format(date, 'HH:mm');
  }

  if (isYesterday(date)) {
    return 'Yesterday';
  }

  if (isThisWeek(date)) {
    return format(date, 'EEEE');
  }

  return format(date, 'dd/MM/yyyy');
};

/**
 * Format a timestamp for display in message bubbles
 */
export const formatMessageTime = (timestamp: string): string => {
  const date = parseISO(timestamp);
  return format(date, 'HH:mm');
};

/**
 * Format a timestamp for the chat header (last seen)
 */
export const formatLastSeen = (timestamp: string, isOnline: boolean): string => {
  if (isOnline) {
    return 'online';
  }

  const date = parseISO(timestamp);

  if (isToday(date)) {
    return `last seen today at ${format(date, 'HH:mm')}`;
  }

  if (isYesterday(date)) {
    return `last seen yesterday at ${format(date, 'HH:mm')}`;
  }

  return `last seen ${format(date, 'dd/MM/yyyy')} at ${format(date, 'HH:mm')}`;
};

/**
 * Format a date for message date separators
 */
export const formatMessageDate = (timestamp: string): string => {
  const date = parseISO(timestamp);

  if (isToday(date)) {
    return 'Today';
  }

  if (isYesterday(date)) {
    return 'Yesterday';
  }

  return format(date, 'MMMM d, yyyy');
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
};

/**
 * Generate a unique ID
 */
export const generateId = (prefix = 'id'): string => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
