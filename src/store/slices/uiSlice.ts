import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode, UIState } from '@/types';
import type { RootState } from '../index';

const getInitialTheme = (): ThemeMode => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  }
  return 'light';
};

const initialState: UIState = {
  theme: getInitialTheme(),
  isSidebarOpen: true,
  isProfileOpen: false,
  isSearchOpen: false,
  isEmojiPickerOpen: false,
  activeChatId: null,
  searchQuery: '',
  isSummaryModalOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', state.theme);
        document.documentElement.classList.toggle('dark', state.theme === 'dark');
      }
    },
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', action.payload);
        document.documentElement.classList.toggle('dark', action.payload === 'dark');
      }
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.isSidebarOpen = action.payload;
    },
    toggleProfile: (state) => {
      state.isProfileOpen = !state.isProfileOpen;
    },
    setProfileOpen: (state, action: PayloadAction<boolean>) => {
      state.isProfileOpen = action.payload;
    },
    toggleSearch: (state) => {
      state.isSearchOpen = !state.isSearchOpen;
    },
    setSearchOpen: (state, action: PayloadAction<boolean>) => {
      state.isSearchOpen = action.payload;
    },
    toggleEmojiPicker: (state) => {
      state.isEmojiPickerOpen = !state.isEmojiPickerOpen;
    },
    setEmojiPickerOpen: (state, action: PayloadAction<boolean>) => {
      state.isEmojiPickerOpen = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearSearchQuery: (state) => {
      state.searchQuery = '';
    },
    toggleSummaryModal: (state) => {
      state.isSummaryModalOpen = !state.isSummaryModalOpen;
    },
    setSummaryModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isSummaryModalOpen = action.payload;
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  toggleSidebar,
  setSidebarOpen,
  toggleProfile,
  setProfileOpen,
  toggleSearch,
  setSearchOpen,
  toggleEmojiPicker,
  setEmojiPickerOpen,
  setSearchQuery,
  clearSearchQuery,
  toggleSummaryModal,
  setSummaryModalOpen,
} = uiSlice.actions;

// Selectors
export const selectTheme = (state: RootState) => state.ui.theme;
export const selectIsSidebarOpen = (state: RootState) => state.ui.isSidebarOpen;
export const selectIsProfileOpen = (state: RootState) => state.ui.isProfileOpen;
export const selectIsSearchOpen = (state: RootState) => state.ui.isSearchOpen;
export const selectIsEmojiPickerOpen = (state: RootState) => state.ui.isEmojiPickerOpen;
export const selectSearchQuery = (state: RootState) => state.ui.searchQuery;
export const selectIsSummaryModalOpen = (state: RootState) => state.ui.isSummaryModalOpen;

export default uiSlice.reducer;
