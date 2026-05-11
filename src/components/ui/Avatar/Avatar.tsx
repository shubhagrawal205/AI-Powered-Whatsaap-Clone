import { memo, useState } from 'react';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  isOnline?: boolean;
  showOnlineIndicator?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeStyles: Record<AvatarSize, { container: string; text: string; indicator: string }> = {
  xs: { container: 'w-8 h-8', text: 'text-xs', indicator: 'w-2 h-2' },
  sm: { container: 'w-10 h-10', text: 'text-sm', indicator: 'w-2.5 h-2.5' },
  md: { container: 'w-12 h-12', text: 'text-base', indicator: 'w-3 h-3' },
  lg: { container: 'w-14 h-14', text: 'text-lg', indicator: 'w-3.5 h-3.5' },
  xl: { container: 'w-20 h-20', text: 'text-2xl', indicator: 'w-4 h-4' },
};

const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const getColorFromName = (name: string): string => {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
  ];
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  return colors[index];
};

export const Avatar = memo(
  ({
    src,
    alt = '',
    name = '',
    size = 'md',
    isOnline = false,
    showOnlineIndicator = false,
    className = '',
    onClick,
  }: AvatarProps) => {
    const [imageError, setImageError] = useState(false);
    const styles = sizeStyles[size];
    const showFallback = !src || imageError;

    return (
      <div
        className={`relative inline-block flex-shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
        onClick={onClick}
      >
        {showFallback ? (
          <div
            className={`
              ${styles.container}
              ${getColorFromName(name)}
              rounded-full flex items-center justify-center text-white font-semibold
              ${styles.text}
            `}
          >
            {name ? getInitials(name) : '?'}
          </div>
        ) : (
          <img
            src={src}
            alt={alt || name}
            className={`${styles.container} rounded-full object-cover`}
            onError={() => setImageError(true)}
          />
        )}
        {showOnlineIndicator && (
          <span
            className={`
              absolute bottom-0 right-0
              ${styles.indicator}
              rounded-full border-2 border-white dark:border-chat-sidebar-dark
              ${isOnline ? 'bg-green-500' : 'bg-gray-400'}
            `}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';
