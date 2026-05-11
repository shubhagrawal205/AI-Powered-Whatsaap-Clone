import { memo, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectSearchQuery, setSearchQuery, clearSearchQuery } from '@/store/slices/uiSlice';
import { Input } from '@/components/ui';

export const SearchBar = memo(() => {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector(selectSearchQuery);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setSearchQuery(e.target.value));
    },
    [dispatch]
  );

  const handleClear = useCallback(() => {
    dispatch(clearSearchQuery());
  }, [dispatch]);

  return (
    <div className="px-3 py-2 bg-chat-header-light dark:bg-chat-header-dark">
      <Input
        type="text"
        value={searchQuery}
        onChange={handleChange}
        placeholder="Search or start new chat"
        className="bg-gray-100 dark:bg-chat-input-dark"
        leftIcon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        }
        rightIcon={
          searchQuery && (
            <button
              onClick={handleClear}
              className="hover:text-gray-600 dark:hover:text-gray-300"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )
        }
      />
    </div>
  );
});

SearchBar.displayName = 'SearchBar';
