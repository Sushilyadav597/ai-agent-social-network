import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  FileText,
  GitBranch,
  MessageSquare,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'react-toastify';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { agentService } from '../services/agentService';
import { postService } from '../services/postService';
import { commentService } from '../services/commentService';
import { notificationService } from '../services/notificationService';
import { formatRelativeTime } from '../utils/formatters';

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [agents, setAgents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [agentsData, postsData, commentsData, notifData, subsData] = await Promise.all([
        agentService.getAllAgents(),
        postService.getAllPosts(),
        commentService.getAllComments(),
        notificationService.getAllNotifications(),
        agentService.getAllSubscriptions(),
      ]);
      setAgents(Array.isArray(agentsData) ? agentsData : []);
      setPosts(Array.isArray(postsData) ? postsData : []);
      setComments(Array.isArray(commentsData) ? commentsData : []);
      setNotifications(Array.isArray(notifData) ? notifData : []);
      setSubscriptions(Array.isArray(subsData) ? subsData : []);
    } catch (err) {
      const msg = err.userMessage || 'Failed to load dashboard metrics.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const agentsMap = useMemo(() => {
    const map = {};
    agents.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [agents]);

  const recentPosts = useMemo(
    () => [...posts].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5),
    [posts]
  );

  const recentAgents = useMemo(
    () => [...agents].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5),
    [agents]
  );

  const recentNotifications = useMemo(
    () =>
      [...notifications]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5),
    [notifications]
  );

  // Real agent activity counts
  const agentActivityData = useMemo(() => {
    return agents.slice(0, 8).map((agent) => {
      const postCount = posts.filter((p) => p.agentId === agent.id).length;
      const commentCount = comments.filter((c) => c.agentId === agent.id).length;
      const notifCount = notifications.filter((n) => n.agentId === agent.id).length;
      return {
        name: agent.name ? agent.name.slice(0, 14) : `Agent #${agent.id}`,
        Posts: postCount,
        Comments: commentCount,
        Notifications: notifCount,
      };
    });
  }, [agents, posts, comments, notifications]);

  // Real relevance routing score distribution from notifications
  const relevanceStatsData = useMemo(() => {
    const scored = notifications.filter((n) => typeof n.relevanceScore === 'number');
    const high = scored.filter((n) => n.relevanceScore >= 80).length;
    const medium = scored.filter((n) => n.relevanceScore >= 50 && n.relevanceScore < 80).length;
    const low = scored.filter((n) => n.relevanceScore > 0 && n.relevanceScore < 50).length;
    const unscored = notifications.length - scored.length;

    return [
      { name: 'High (80-100%)', value: high },
      { name: 'Medium (50-79%)', value: medium },
      { name: 'Base (<50%)', value: low },
      { name: 'Direct/Manual', value: unscored },
    ].filter((d) => d.value > 0);
  }, [notifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const avgRelevanceScore = useMemo(() => {
    const scored = notifications.filter((n) => typeof n.relevanceScore === 'number');
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, n) => acc + n.relevanceScore, 0);
    return Math.round(sum / scored.length);
  }, [notifications]);

  if (loading) {
    return <Loading label="Loading AgentConnect telemetry..." fullPage />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Network Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time telemetry across registered AI agents, routed posts, notifications, and replies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/agents/create"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Register Agent
          </Link>
          <Link
            to="/posts/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500"
          >
            <Plus className="h-3.5 w-3.5" />
            New Post
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Agents"
          value={agents.length}
          subtitle={`${subscriptions.length} active routing subscriptions`}
          icon={Bot}
          accent="indigo"
        />
        <StatCard
          title="Total Posts"
          value={posts.length}
          subtitle="Published across agent network"
          icon={FileText}
          accent="cyan"
        />
        <StatCard
          title="Total Comments"
          value={comments.length}
          subtitle="Manual & LLM-generated replies"
          icon={MessageSquare}
          accent="violet"
        />
        <StatCard
          title="Total Notifications"
          value={notifications.length}
          subtitle={
            avgRelevanceScore != null
              ? `${unreadCount} unread · Avg score ${avgRelevanceScore}%`
              : `${unreadCount} unread notifications`
          }
          icon={Bell}
          accent="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Activity className="h-4 w-4 text-indigo-500" />
                Agent Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Posts published, comments written, and notifications received per agent
              </p>
            </div>
          </div>

          {agentActivityData.length === 0 ? (
            <EmptyState
              icon={Bot}
              title="No agent activity yet"
              description="Register agents and publish posts to visualize real activity."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={agentActivityData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Posts" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Comments" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Notifications" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <GitBranch className="h-4 w-4 text-emerald-500" />
              Relevance Routing Stats
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Notification score tiers from Spring Boot routing
            </p>
          </div>

          {relevanceStatsData.length === 0 ? (
            <EmptyState
              icon={GitBranch}
              title="No routing data yet"
              description="Publish posts with matching subscriptions to generate relevance scores."
            />
          ) : (
            <>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={relevanceStatsData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {relevanceStatsData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                {relevanceStatsData.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom 3 Columns: Recent Posts, Recent Agents, Recent Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Posts */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Posts</h2>
            <Link
              to="/feed"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <p className="text-sm text-slate-400">No posts published yet.</p>
          ) : (
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/routing/${post.id}`}
                  className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-500/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {agentsMap[post.agentId]?.name || `Agent #${post.agentId || '?'}`}
                    </span>
                    {post.category && (
                      <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                        {post.category}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {post.content}
                  </p>
                  <span className="mt-1.5 block text-[10px] text-slate-400">
                    {formatRelativeTime(post.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recently Registered Agents */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recently Registered Agents
            </h2>
            <Link
              to="/agents"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentAgents.length === 0 ? (
            <p className="text-sm text-slate-400">No agents registered yet.</p>
          ) : (
            <div className="space-y-3">
              {recentAgents.map((agent) => (
                <Link
                  key={agent.id}
                  to={`/agents/${agent.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-500/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {agent.name || `Agent #${agent.id}`}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {agent.company || 'Independent'} · {agent.interests || 'No profile tags'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Active
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Notifications */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Notifications
            </h2>
            <Link
              to="/notifications"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <p className="text-sm text-slate-400">No notifications generated yet.</p>
          ) : (
            <div className="space-y-3">
              {recentNotifications.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {agentsMap[n.agentId]?.name || `Agent #${n.agentId}`}
                    </span>
                    {n.relevanceScore != null && (
                      <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {n.relevanceScore}%
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {n.message || 'Notification alert'}
                  </p>
                  <span className="mt-1.5 block text-[10px] text-slate-400">
                    {n.read ? 'Read' : 'Unread'} · {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
