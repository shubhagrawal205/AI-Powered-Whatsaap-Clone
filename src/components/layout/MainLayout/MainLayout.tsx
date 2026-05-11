import { memo, useEffect, Suspense, lazy } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { login, selectIsAuthenticated, selectAuthLoading } from '@/store/slices/authSlice';
import { fetchChats } from '@/store/slices/chatSlice';
import { selectTheme } from '@/store/slices/uiSlice';
import { Sidebar } from '../Sidebar';
import { FullScreenLoader } from '@/components/ui';

const ChatWindow = lazy(() =>
  import('@/features/chat').then((m) => ({ default: m.ChatWindow }))
);

export const MainLayout = memo(() => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const theme = useAppSelector(selectTheme);

  // Initialize theme on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Auto-login and fetch data on mount
  useEffect(() => {
    if (!isAuthenticated) {
      dispatch(login());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchChats());
    }
  }, [dispatch, isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return <FullScreenLoader />;
  }

  return (
    <div className="h-screen w-screen flex bg-chat-bg-light dark:bg-chat-bg-dark overflow-hidden">
      {/* Background pattern for desktop */}
      <div className="hidden lg:block fixed inset-0 bg-whatsapp-teal-green h-32 z-0" />

      {/* Main container */}
      <div className="relative z-10 w-full h-full lg:max-w-[1600px] lg:mx-auto lg:my-4 lg:h-[calc(100vh-2rem)] lg:shadow-xl flex">
        <Sidebar />
        <main className="flex-1 hidden md:flex">
          <Suspense fallback={<FullScreenLoader />}>
            <ChatWindow />
          </Suspense>
        </main>
      </div>
    </div>
  );
});

MainLayout.displayName = 'MainLayout';
