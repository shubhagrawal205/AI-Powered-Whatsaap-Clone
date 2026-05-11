import { memo, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectCurrentUser, updateUserStatus } from '@/store/slices/authSlice';
import { selectIsProfileOpen, setProfileOpen } from '@/store/slices/uiSlice';
import { Avatar, Button, Input } from '@/components/ui';

export const UserProfile = memo(() => {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const isOpen = useAppSelector(selectIsProfileOpen);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState(currentUser?.status || '');

  if (!isOpen || !currentUser) return null;

  const handleClose = () => {
    dispatch(setProfileOpen(false));
    setIsEditingStatus(false);
  };

  const handleSaveStatus = () => {
    if (newStatus.trim() !== currentUser.status) {
      dispatch(updateUserStatus({ userId: currentUser.id, status: newStatus.trim() }));
    }
    setIsEditingStatus(false);
  };

  return (
    <div className="absolute inset-0 z-20 bg-chat-sidebar-light dark:bg-chat-sidebar-dark flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-6 px-6 py-4 bg-whatsapp-teal-green text-white">
        <Button variant="ghost" size="icon" onClick={handleClose} className="text-white">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </Button>
        <h2 className="text-xl font-medium">Profile</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Avatar Section */}
        <div className="flex justify-center py-8 bg-chat-header-light dark:bg-chat-header-dark">
          <Avatar
            src={currentUser.avatar}
            name={currentUser.name}
            size="xl"
            className="w-48 h-48"
          />
        </div>

        {/* Name Section */}
        <div className="px-6 py-4 bg-white dark:bg-chat-sidebar-dark">
          <label className="text-sm text-whatsapp-teal-green font-medium">Your name</label>
          <p className="mt-1 text-gray-900 dark:text-white">{currentUser.name}</p>
        </div>

        <div className="h-2 bg-gray-100 dark:bg-chat-bg-dark" />

        {/* About Section */}
        <div className="px-6 py-4 bg-white dark:bg-chat-sidebar-dark">
          <label className="text-sm text-whatsapp-teal-green font-medium">About</label>
          {isEditingStatus ? (
            <div className="mt-2 flex items-center gap-2">
              <Input
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="flex-1"
                autoFocus
              />
              <Button size="sm" onClick={handleSaveStatus}>
                Save
              </Button>
            </div>
          ) : (
            <div
              className="mt-1 flex items-center justify-between cursor-pointer"
              onClick={() => {
                setNewStatus(currentUser.status);
                setIsEditingStatus(true);
              }}
            >
              <p className="text-gray-900 dark:text-white">{currentUser.status}</p>
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

UserProfile.displayName = 'UserProfile';
