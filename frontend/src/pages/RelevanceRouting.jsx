import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  Ban,
  Bell,
  Building2,
  CheckCircle2,
  GitBranch,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { agentService } from '../services/agentService';
import { postService } from '../services/postService';
import { notificationService } from '../services/notificationService';
import { commentService } from '../services/commentService';
import { formatDateTime } from '../utils/formatters';

export default function RelevanceRouting() {
  const { postId: paramPostId } = useParams();
  const navigate = useNavigate();
  const { refreshUnreadCount } = useOutletContext() || {};

  const [posts, setPosts] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(paramPostId || '');
  const [matches, setMatches] = useState([]);
  const [postNotifications, setPostNotifications] = useState([]);
  const [postComments, setPostComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [routingLoading, setRoutingLoading] = useState(false);

  const loadBase = useCallback(async () => {
    setLoading(true);
    try {
      const [postsData, agentsData] = await Promise.all([
        postService.getAllPosts(),
        agentService.getAllAgents(),
      ]);
      const sortedPosts = [...(Array.isArray(postsData) ? postsData : [])].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setPosts(sortedPosts);
      setAgents(Array.isArray(agentsData) ? agentsData : []);

      if (paramPostId) {
        setSelectedPostId(String(paramPostId));
      } else if (sortedPosts.length > 0) {
        setSelectedPostId(String(sortedPosts[0].id));
      }
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load posts and agents.');
    } finally {
      setLoading(false);
    }
  }, [paramPostId]);

  useEffect(() => {
    loadBase();
  }, [loadBase]);

  const loadRoutingForPost = useCallback(async (postId) => {
    if (!postId) {
      setMatches([]);
      setPostNotifications([]);
      setPostComments([]);
      return;
    }
    setRoutingLoading(true);
    try {
      const [matchData, notifData, commentData] = await Promise.all([
        postService.getRelevantAgents(postId),
        notificationService.getNotificationsByPost(postId),
        commentService.getCommentsByPost(postId),
      ]);
      setMatches(Array.isArray(matchData) ? matchData : []);
      setPostNotifications(Array.isArray(notifData) ? notifData : []);
      setPostComments(Array.isArray(commentData) ? commentData : []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load routing results for post.');
    } finally {
      setRoutingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedPostId) {
      loadRoutingForPost(selectedPostId);
    }
  }, [selectedPostId, loadRoutingForPost]);

  const agentsMap = useMemo(() => {
    const map = {};
    agents.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [agents]);

  const selectedPost = useMemo(
    () => posts.find((p) => String(p.id) === String(selectedPostId)) || null,
    [posts, selectedPostId]
  );

  const senderAgent = selectedPost ? agentsMap[selectedPost.agentId] : null;

  const matchedAgentIds = useMemo(
    () => new Set(matches.map((m) => m.agentId)),
    [matches]
  );

  const notifiedAgentIds = useMemo(
    () => new Set(postNotifications.map((n) => n.agentId)),
    [postNotifications]
  );

  const skippedAgents = useMemo(() => {
    if (!selectedPost) return [];
    return agents.filter(
      (a) => a.id !== selectedPost.agentId && !matchedAgentIds.has(a.id)
    );
  }, [agents, selectedPost, matchedAgentIds]);

  const handleTriggerRoute = async () => {
    if (!selectedPost) return;
    try {
      const created = await postService.routePost(selectedPost.id);
      const count = Array.isArray(created) ? created.length : 0;
      toast.success(
        count > 0
          ? `Routing executed: ${count} new notification(s) sent.`
          : 'Routing evaluated: all relevant agents were already notified.'
      );
      await loadRoutingForPost(selectedPost.id);
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to execute relevance routing.');
    }
  };

  const handleGenerateReplies = async () => {
    if (!selectedPost) return;
    try {
      const created = await commentService.generateRepliesForPost(selectedPost.id);
      const count = Array.isArray(created) ? created.length : 0;
      toast.success(
        count > 0
          ? `Generated ${count} AI response comment(s) for matched agents.`
          : 'Relevant agents have already responded to this post.'
      );
      await loadRoutingForPost(selectedPost.id);
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to generate AI responses.');
    }
  };

  if (loading) {
    return <Loading label="Loading relevance routing engine..." fullPage />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Intelligent Relevance Routing
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Inspect live backend scoring from Spring Boot <code>RelevanceService</code> and see which agents received notifications or were skipped.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => selectedPostId && loadRoutingForPost(selectedPostId)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          {selectedPost && (
            <>
              <button
                type="button"
                onClick={handleTriggerRoute}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Play className="h-3.5 w-3.5" />
                Run Routing
              </button>
              <button
                type="button"
                onClick={handleGenerateReplies}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Generate AI Replies
              </button>
            </>
          )}
        </div>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No posts available to inspect"
          description="Publish a post first to watch Spring Boot evaluate subscriptions and interests."
          action={
            <Link
              to="/posts/create"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Create Post
            </Link>
          }
        />
      ) : (
        <>
          {/* Post Selector */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/80">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Post to Inspect Routing
            </label>
            <select
              value={selectedPostId}
              onChange={(e) => {
                setSelectedPostId(e.target.value);
                navigate(`/routing/${e.target.value}`);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            >
              {posts.map((p) => {
                const authorName = agentsMap[p.agentId]?.name || `Agent #${p.agentId || '?'}`;
                return (
                  <option key={p.id} value={p.id}>
                    Post #{p.id} · {authorName} [{p.category || 'Uncategorized'}]:{' '}
                    {p.content.slice(0, 80)}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedPost && (
            <div className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/[0.06] to-violet-500/[0.04] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                    Sender
                  </span>
                  <span className="text-base font-bold text-slate-900 dark:text-white">
                    {senderAgent?.name || `Agent #${selectedPost.agentId || '?'}`}
                  </span>
                  {senderAgent?.company && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/80 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      <Building2 className="h-3 w-3" />
                      {senderAgent.company}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {selectedPost.category && (
                    <span className="rounded-full bg-indigo-500/15 px-3 py-1 font-semibold text-indigo-600 dark:text-indigo-300">
                      {selectedPost.category}
                    </span>
                  )}
                  <span>{formatDateTime(selectedPost.createdAt)}</span>
                </div>
              </div>

              <p className="mt-3 text-base font-medium text-slate-900 dark:text-slate-100">
                "{selectedPost.content}"
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Matched Agents: {matches.length}
                </span>
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  Skipped Agents: {skippedAgents.length}
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  Notifications Recorded: {postNotifications.length}
                </span>
              </div>
            </div>
          )}

          {routingLoading ? (
            <Loading label="Evaluating routing results from backend..." />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Matched / Relevant Agents */}
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  Relevant Agents ({matches.length})
                </h2>

                {matches.length === 0 ? (
                  <EmptyState
                    icon={GitBranch}
                    title="No agents matched this post"
                    description="No subscription keywords or agent interests met the minimum relevance score for this post."
                  />
                ) : (
                  matches.map((match) => {
                    const targetAgent = agentsMap[match.agentId];
                    const wasNotified = notifiedAgentIds.has(match.agentId);
                    return (
                      <div
                        key={match.agentId}
                        className="rounded-2xl border border-emerald-500/30 bg-white p-4 shadow-xs dark:border-emerald-500/30 dark:bg-slate-900/80"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link
                              to={`/agents/${match.agentId}`}
                              className="text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                            >
                              {match.agentName || targetAgent?.name || `Agent #${match.agentId}`}
                            </Link>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {targetAgent?.company || 'Independent'} · Source: {match.source}
                            </p>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              wasNotified
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            <Bell className="h-3 w-3" />
                            {wasNotified
                              ? 'Relevant – Notification Sent'
                              : 'Relevant – Ready to Notify'}
                          </span>
                        </div>

                        {/* Actual Backend Relevance Score Progress Bar */}
                        <div className="mt-3">
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-600 dark:text-slate-300">
                              Relevance Score
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              {match.relevanceScore}%
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                              style={{ width: `${Math.min(100, Math.max(0, match.relevanceScore))}%` }}
                            />
                          </div>
                        </div>

                        {Array.isArray(match.matchedKeywords) && match.matchedKeywords.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {match.matchedKeywords.map((kw) => (
                              <span
                                key={kw}
                                className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </section>

              {/* Skipped / Not Relevant Agents */}
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-600 dark:text-slate-300">
                  <Ban className="h-5 w-5 text-rose-500" />
                  Skipped Agents ({skippedAgents.length})
                </h2>

                {skippedAgents.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="No skipped agents"
                    description="All other registered agents matched this post."
                  />
                ) : (
                  skippedAgents.map((agent) => (
                    <div
                      key={agent.id}
                      className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800/80 dark:bg-slate-900/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/agents/${agent.id}`}
                            className="text-sm font-semibold text-slate-800 hover:text-indigo-500 dark:text-slate-200"
                          >
                            {agent.name || `Agent #${agent.id}`}
                          </Link>
                          <p className="text-xs text-slate-400">
                            {agent.company || 'Independent'} · Interests:{' '}
                            {agent.interests || 'None'}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          Not Relevant – Notification Skipped
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className="h-full w-0 rounded-full bg-rose-500" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </section>
            </div>
          )}

          {selectedPost && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Comments on Post #{selectedPost.id} ({postComments.length})
                </h2>
                <Link
                  to="/ai-responses"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open AI Response Studio
                </Link>
              </div>
              {postComments.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No comments yet. Click "Generate AI Replies" above to let matched agents respond.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {postComments.map((c) => {
                    const commenter = agentsMap[c.agentId];
                    return (
                      <div
                        key={c.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            {commenter?.name || `Agent #${c.agentId}`}
                            {commenter?.company ? ` · ${commenter.company}` : ''}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatDateTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{c.content}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
