import { memo } from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | 'none';
}

export const Skeleton = memo(
  ({
    className = '',
    variant = 'rectangular',
    width,
    height,
    animation = 'pulse',
  }: SkeletonProps) => {
    const variantStyles = {
      text: 'rounded',
      circular: 'rounded-full',
      rectangular: 'rounded-lg',
    };

    const animationStyles = {
      pulse: 'animate-pulse',
      wave: 'animate-shimmer',
      none: '',
    };

    return (
      <div
        className={`
          bg-gray-200 dark:bg-gray-700
          ${variantStyles[variant]}
          ${animationStyles[animation]}
          ${className}
        `}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
        }}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

export const ChatItemSkeleton = memo(() => (
  <div className="flex items-center gap-3 p-3">
    <Skeleton variant="circular" width={48} height={48} />
    <div className="flex-1">
      <Skeleton variant="text" height={16} width="60%" className="mb-2" />
      <Skeleton variant="text" height={14} width="80%" />
    </div>
  </div>
));

ChatItemSkeleton.displayName = 'ChatItemSkeleton';

export const MessageSkeleton = memo(({ isOutgoing = false }: { isOutgoing?: boolean }) => (
  <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} mb-2`}>
    <div
      className={`
        max-w-[70%] p-3 rounded-lg
        ${isOutgoing ? 'bg-gray-200 dark:bg-gray-700' : 'bg-gray-100 dark:bg-gray-600'}
      `}
    >
      <Skeleton variant="text" height={14} width={200} className="mb-1" />
      <Skeleton variant="text" height={14} width={150} />
    </div>
  </div>
));

MessageSkeleton.displayName = 'MessageSkeleton';
