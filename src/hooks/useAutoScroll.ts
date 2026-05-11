import { useEffect, useRef, useCallback } from 'react';

interface UseAutoScrollOptions {
  dependency?: unknown;
  behavior?: ScrollBehavior;
  threshold?: number;
}

/**
 * Auto-scrolls a container to the bottom when new content is added.
 * Only scrolls if the user is near the bottom (within threshold).
 */
export function useAutoScroll<T extends HTMLElement>({
  dependency,
  behavior = 'smooth',
  threshold = 100,
}: UseAutoScrollOptions = {}) {
  const containerRef = useRef<T>(null);
  const shouldAutoScroll = useRef(true);

  const scrollToBottom = useCallback(() => {
    if (containerRef.current && shouldAutoScroll.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior,
      });
    }
  }, [behavior]);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      shouldAutoScroll.current = distanceFromBottom <= threshold;
    }
  }, [threshold]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  useEffect(() => {
    scrollToBottom();
  }, [dependency, scrollToBottom]);

  return { containerRef, scrollToBottom };
}
