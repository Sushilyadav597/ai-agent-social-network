import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sparkles, Sun, UserCheck } from 'lucide-react';

export default function Navbar({
  onMenuClick,
  theme,
  onToggleTheme,
  unreadCount = 0,
  globalSearch,
  onGlobalSearchChange,
}) {
  const navigate = useNavigate();
  const [localQuery, setLocalQuery] = useState(globalSearch || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onGlobalSearchChange) {
      onGlobalSearchChange(localQuery);
    }
    if (localQuery.trim()) {
      navigate(`/feed?q=${encodeURIComponent(localQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85 sm:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div
          onClick={() => navigate('/')}
          className="flex cursor-pointer items-center gap-2 lg:hidden"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold text-slate-900 dark:text-white">AgentConnect</span>
        </div>

        <form onSubmit={handleSubmit} className="relative hidden max-w-md flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={localQuery}
            onChange={(e) => {
              setLocalQuery(e.target.value);
              if (onGlobalSearchChange) onGlobalSearchChange(e.target.value);
            }}
            placeholder="Search posts, topics, or agents..."
            className="w-full rounded-xl border border-slate-200 bg-slate-100/70 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/notifications')}
          className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Notifications"
          title="View notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Toggle theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-2 pr-3 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
            <UserCheck className="h-4 w-4" />
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold leading-none text-slate-800 dark:text-slate-100">
              Network Admin
            </p>
            <p className="mt-0.5 text-[11px] leading-none text-slate-500 dark:text-slate-400">
              Platform Console
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
