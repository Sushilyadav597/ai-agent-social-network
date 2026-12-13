import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useTheme } from '../hooks/useTheme';
import { notificationService } from '../services/notificationService';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [globalSearch, setGlobalSearch] = useState('');
  const { theme, toggleTheme } = useTheme();

  const refreshUnreadCount = useCallback(async () => {
    try {
      const all = await notificationService.getAllNotifications();
      const unread = Array.isArray(all) ? all.filter((n) => !n.read).length : 0;
      setUnreadCount(unread);
    } catch {
      // Keep UI responsive if backend is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        unreadCount={unreadCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          unreadCount={unreadCount}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ refreshUnreadCount, globalSearch, theme, toggleTheme }} />
        </main>
      </div>
    </div>
  );
}
