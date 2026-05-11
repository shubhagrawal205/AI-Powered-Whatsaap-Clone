import { memo } from 'react';

interface SuggestionChipsProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
  isLoading?: boolean;
  className?: string;
}

export const SuggestionChips = memo(
  ({ suggestions, onSelect, isLoading = false, className = '' }: SuggestionChipsProps) => {
    if (isLoading) {
      return (
        <div className={`flex flex-wrap gap-2 ${className}`}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"
            />
          ))}
        </div>
      );
    }

    if (suggestions.length === 0) return null;

    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSelect(suggestion)}
            className="
              px-4 py-2 text-sm
              bg-gray-100 dark:bg-chat-input-dark
              hover:bg-gray-200 dark:hover:bg-chat-hover-dark
              text-gray-700 dark:text-gray-200
              rounded-full
              border border-gray-200 dark:border-gray-600
              transition-all duration-200
              hover:scale-105 hover:shadow-sm
              focus:outline-none focus:ring-2 focus:ring-whatsapp-green/50
            "
          >
            {suggestion}
          </button>
        ))}
      </div>
    );
  }
);

SuggestionChips.displayName = 'SuggestionChips';
