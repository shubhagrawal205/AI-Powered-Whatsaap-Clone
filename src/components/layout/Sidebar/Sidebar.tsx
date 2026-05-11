import { memo } from 'react';
import { SidebarHeader } from './SidebarHeader';
import { SearchBar } from './SearchBar';
import { UserProfile } from './UserProfile';
import { ChatList } from '@/features/chat';

export const Sidebar = memo(() => {
  return (
    <aside className="relative w-full md:w-[400px] lg:w-[420px] h-full flex flex-col bg-chat-sidebar-light dark:bg-chat-sidebar-dark border-r border-gray-200 dark:border-gray-700">
      <SidebarHeader />
      <SearchBar />
      <ChatList />
      <UserProfile />
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';
