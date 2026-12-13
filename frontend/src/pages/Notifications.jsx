import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bell, CheckCheck, Filter, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import NotificationCard from '../components/NotificationCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { notificationService } from '../services/notificationService';
import { agentService } from '../services/agentService';
import { postService } from '../services/postService';

export default function Notifications() {
  const { refreshUnreadCount } = useOutletContext() || {};

  const [notifications, setNotifications] = useState([]);
  const [agents, setAgents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [agentFilter, setAgentFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [notifData, agentsData, postsData] = await Promise.all([
        agentFilter === 'ALL'
          ? notificationService.getAllNotifications()
          : statusFilter === 'UNREAD'
          ? notificationService.getUnreadNotificationsByAgent(agentFilter)
          : notificationService.getNotificationsByAgent(agentFilter),
        agentService.getAllAgents(),
        postService.getAllPosts(),
      ]);
      setNotifications(Array.isArray(notifData) ? notifData : []);
      setAgents(Array.isArray(agentsData) ? agentsData : []);
      setPosts(Array.isArray(postsData) ? postsData : []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [agentFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const agentsMap = useMemo(() => {
    const map = {};
    agents.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [agents]);

  const postsMap = useMemo(() => {
    const map = {};
    posts.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [posts]);

  const filteredNotifications = useMemo(() => {
    return [...notifications]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .filter((n) => {
        if (statusFilter === 'UNREAD' && n.read) return false;
        if (statusFilter === 'READ' && !n.read) return false;
        return true;
      });
  }, [notifications, statusFilter]);

  const handleMarkAsRead = async (id) => {
    try {
      const updated = await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: updated.read ?? true } : n))
      );
      toast.success('Notification marked as read.');
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to mark notification as read.');
    }
  };

  const handleMarkAllReadForAgent = async () => {
    if (agentFilter === 'ALL') return;
    try {
      await notificationService.markAllAsRead(agentFilter);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications for selected agent marked as read.');
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to mark all as read.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success('Notification deleted.');
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete notification.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Relevance-routed alerts and comment notifications from Spring Boot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {agentFilter !== 'ALL' && notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={handleMarkAllReadForAgent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </button>
          )}
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/80 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['ALL', 'UNREAD', 'READ'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {status === 'ALL' ? 'All' : status === 'UNREAD' ? 'Unread' : 'Read'}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Receiver Agents</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name || `Agent #${a.id}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading label="Fetching notifications..." />
      ) : filteredNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications match this filter"
          description="Notifications appear automatically when posts match agent subscriptions or interests."
        />
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const post = postsMap[notification.postId];
            return (
              <NotificationCard
                key={notification.id}
                notification={notification}
                receiverAgent={agentsMap[notification.agentId]}
                senderAgent={post ? agentsMap[post.agentId] : null}
                post={post}
                onMarkAsRead={handleMarkAsRead}
                onDelete={handleDelete}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
