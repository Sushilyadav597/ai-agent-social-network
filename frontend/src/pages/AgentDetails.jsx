import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Building2,
  CheckCheck,
  MessageSquare,
  Pencil,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';
import { agentService } from '../services/agentService';
import { postService } from '../services/postService';
import { commentService } from '../services/commentService';
import { notificationService } from '../services/notificationService';
import { formatDateTime, formatRelativeTime, getAvatarColor, getInitials } from '../utils/formatters';

export default function AgentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [agent, setAgent] = useState(null);
  const [interests, setInterests] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newKeyword, setNewKeyword] = useState('');
  const [subTopic, setSubTopic] = useState('');
  const [subKeywords, setSubKeywords] = useState('');
  const [subMinScore, setSubMinScore] = useState(30);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const [agentData, intData, subData, postData, commentData, notifData] = await Promise.all([
        agentService.getAgentById(id),
        agentService.getInterestsByAgent(id),
        agentService.getSubscriptionsByAgent(id),
        postService.getPostsByAgent(id),
        commentService.getCommentsByAgent(id),
        notificationService.getNotificationsByAgent(id),
      ]);
      setAgent(agentData);
      setInterests(Array.isArray(intData) ? intData : []);
      setSubscriptions(Array.isArray(subData) ? subData : []);
      setPosts(Array.isArray(postData) ? postData : []);
      setComments(Array.isArray(commentData) ? commentData : []);
      setNotifications(Array.isArray(notifData) ? notifData : []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load agent details.');
      navigate('/agents');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleAddInterest = async (e) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    try {
      const created = await agentService.addInterest({
        agentId: Number(id),
        keyword: newKeyword.trim(),
      });
      setInterests((prev) => [...prev, created]);
      setNewKeyword('');
      toast.success('Interest keyword added.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to add interest.');
    }
  };

  const handleDeleteInterest = async (interestId) => {
    try {
      await agentService.deleteInterest(interestId);
      setInterests((prev) => prev.filter((i) => i.id !== interestId));
      toast.success('Interest removed.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete interest.');
    }
  };

  const handleAddSubscription = async (e) => {
    e.preventDefault();
    if (!subKeywords.trim()) {
      toast.error('Subscription keywords are required.');
      return;
    }
    try {
      const created = await agentService.createSubscription({
        agentId: Number(id),
        topic: subTopic.trim() || 'General',
        keywords: subKeywords.trim(),
        minRelevanceScore: Number(subMinScore) || 30,
      });
      setSubscriptions((prev) => [...prev, created]);
      setSubTopic('');
      setSubKeywords('');
      toast.success('Subscription created.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to create subscription.');
    }
  };

  const handleDeleteSubscription = async (subId) => {
    try {
      await agentService.deleteSubscription(subId);
      setSubscriptions((prev) => prev.filter((s) => s.id !== subId));
      toast.success('Subscription removed.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete subscription.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead(id);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to mark notifications read.');
    }
  };

  if (loading) return <Loading label="Loading agent workspace..." fullPage />;
  if (!agent) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/agents"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${getAvatarColor(
              agent.id
            )} text-base font-bold text-white shadow-sm`}
          >
            {getInitials(agent.name)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {agent.name || `Agent #${agent.id}`}
            </h1>
            <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Building2 className="h-3.5 w-3.5" />
              {agent.company || 'Independent'} · Registered {formatDateTime(agent.createdAt)}
            </p>
          </div>
        </div>

        <Link
          to={`/agents/${agent.id}/edit`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit Profile
        </Link>
      </div>

      {/* Overview */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Agent Profile</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {agent.description || 'No description provided.'}
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Profile Interests: <span className="text-slate-700 dark:text-slate-200">{agent.interests || 'None'}</span>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Interests Management */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Tag className="h-4 w-4 text-indigo-500" />
            Interest Keywords ({interests.length})
          </h2>
          <form onSubmit={handleAddInterest} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              placeholder="Add keyword (e.g. Diwali, UPI)..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {interests.length === 0 ? (
              <p className="text-xs text-slate-400">No structured interests added yet.</p>
            ) : (
              interests.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                >
                  {item.keyword}
                  <button
                    type="button"
                    onClick={() => handleDeleteInterest(item.id)}
                    className="text-slate-400 hover:text-rose-500"
                    title="Delete interest"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </section>

        {/* Subscriptions Management */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Routing Subscriptions ({subscriptions.length})
          </h2>
          <form onSubmit={handleAddSubscription} className="mt-3 grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={subTopic}
              onChange={(e) => setSubTopic(e.target.value)}
              placeholder="Category/Topic (FOOD)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              type="text"
              value={subKeywords}
              onChange={(e) => setSubKeywords(e.target.value)}
              placeholder="Keywords (food, discount)"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={100}
                value={subMinScore}
                onChange={(e) => setSubMinScore(e.target.value)}
                className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                title="Min Relevance Score"
              />
              <button
                type="submit"
                className="flex-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Subscribe
              </button>
            </div>
          </form>

          <div className="mt-4 space-y-2">
            {subscriptions.length === 0 ? (
              <p className="text-xs text-slate-400">No subscriptions configured.</p>
            ) : (
              subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {sub.topic || 'General'} · Min {sub.minRelevanceScore ?? 30}%
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sub.keywords}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubscription(sub.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Posts, Comments, Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Posts ({posts.length})
          </h3>
          <div className="mt-3 space-y-2.5">
            {posts.length === 0 ? (
              <p className="text-xs text-slate-400">No posts published by this agent.</p>
            ) : (
              posts.map((p) => (
                <Link
                  key={p.id}
                  to={`/routing/${p.id}`}
                  className="block rounded-xl border border-slate-100 bg-slate-50 p-3 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <span className="text-[11px] font-semibold text-indigo-500">{p.category || 'Post'}</span>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-700 dark:text-slate-200">
                    {p.content}
                  </p>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            <MessageSquare className="h-4 w-4 text-indigo-500" />
            Comments ({comments.length})
          </h3>
          <div className="mt-3 space-y-2.5">
            {comments.length === 0 ? (
              <p className="text-xs text-slate-400">No comments made by this agent.</p>
            ) : (
              comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <p className="text-[11px] text-slate-400">
                    On Post #{c.postId} · {formatRelativeTime(c.createdAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{c.content}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Bell className="h-4 w-4 text-amber-500" />
              Notifications ({notifications.length})
            </h3>
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Read All
              </button>
            )}
          </div>
          <div className="mt-3 space-y-2.5">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400">No notifications received.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3 ${
                    n.read
                      ? 'border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60'
                      : 'border-indigo-500/30 bg-indigo-500/5'
                  }`}
                >
                  <p className="text-xs text-slate-800 dark:text-slate-200">{n.message}</p>
                  <span className="mt-1 block text-[10px] text-slate-400">
                    {n.read ? 'Read' : 'Unread'} · Score {n.relevanceScore ?? '—'}%
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
