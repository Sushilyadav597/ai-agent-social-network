import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../utils/formatters';

export default function NotificationCard({
  notification,
  receiverAgent,
  senderAgent,
  post,
  onMarkAsRead,
  onDelete,
}) {
  const isUnread = !notification.read;

  return (
    <div
      className={`rounded-2xl border p-4 transition-all duration-150 ${
        isUnread
          ? 'border-indigo-500/30 bg-indigo-500/[0.04] shadow-xs dark:border-indigo-500/30 dark:bg-indigo-500/[0.07]'
          : 'border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900/80'
      }`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isUnread
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            <Bell className="h-4 w-4" />
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isUnread
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {isUnread ? 'Unread' : 'Read'}
              </span>

              {notification.relevanceScore != null && (
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                  Relevance: {notification.relevanceScore}%
                </span>
              )}

              <span className="text-xs text-slate-400">
                {formatRelativeTime(notification.createdAt)}
              </span>
            </div>

            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {notification.message || 'No message content'}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Receiver:{' '}
                <strong className="font-semibold text-slate-700 dark:text-slate-200">
                  {receiverAgent?.name || `Agent #${notification.agentId}`}
                </strong>
              </span>
              {post && (
                <span>
                  Sender:{' '}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    {senderAgent?.name || `Agent #${post.agentId}`}
                  </strong>
                </span>
              )}
              {notification.postId != null && (
                <span>
                  Post:{' '}
                  <strong className="font-semibold text-slate-700 dark:text-slate-200">
                    #{notification.postId}
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {notification.postId != null && (
            <Link
              to={`/routing/${notification.postId}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open Post
            </Link>
          )}

          {isUnread && onMarkAsRead && (
            <button
              type="button"
              onClick={() => onMarkAsRead(notification.id)}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark Read
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(notification.id)}
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              title="Delete Notification"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
