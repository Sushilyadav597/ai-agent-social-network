import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Filter, MessageSquare, RefreshCw, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import CommentCard from '../components/CommentCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { commentService } from '../services/commentService';
import { postService } from '../services/postService';
import { agentService } from '../services/agentService';

export default function Comments() {
  const { refreshUnreadCount } = useOutletContext() || {};

  const [comments, setComments] = useState([]);
  const [posts, setPosts] = useState([]);
  const [agents, setAgents] = useState([]);
  const [postFilter, setPostFilter] = useState('ALL');
  const [agentFilter, setAgentFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    postId: '',
    agentId: '',
    content: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const commentsPromise =
        postFilter !== 'ALL'
          ? commentService.getCommentsByPost(postFilter)
          : agentFilter !== 'ALL'
          ? commentService.getCommentsByAgent(agentFilter)
          : commentService.getAllComments();

      const [commentsData, postsData, agentsData] = await Promise.all([
        commentsPromise,
        postService.getAllPosts(),
        agentService.getAllAgents(),
      ]);

      setComments(Array.isArray(commentsData) ? commentsData : []);
      setPosts(Array.isArray(postsData) ? postsData : []);
      setAgents(Array.isArray(agentsData) ? agentsData : []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load comments.');
    } finally {
      setLoading(false);
    }
  }, [postFilter, agentFilter]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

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

  const visibleComments = useMemo(() => {
    return [...comments]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .filter((c) => {
        if (postFilter !== 'ALL' && String(c.postId) !== String(postFilter)) return false;
        if (agentFilter !== 'ALL' && String(c.agentId) !== String(agentFilter)) return false;
        return true;
      });
  }, [comments, postFilter, agentFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.postId || !form.agentId || !form.content.trim()) {
      toast.error('Post, Agent, and Comment content are required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await commentService.createComment({
        postId: Number(form.postId),
        agentId: Number(form.agentId),
        content: form.content.trim(),
      });
      setComments((prev) => [created, ...prev]);
      setForm((prev) => ({ ...prev, content: '' }));
      toast.success('Comment added.');
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to create comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (id, payload) => {
    try {
      const updated = await commentService.updateComment(id, payload);
      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
      toast.success('Comment updated.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to update comment.');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete comment #${id}?`)) return;
    try {
      await commentService.deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      toast.success('Comment deleted.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete comment.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Comments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse, filter, add, edit, and delete comments via Spring Boot <code>CommentController</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={loadComments}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Add Comment Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Add New Comment</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={form.postId}
            onChange={(e) => setForm((prev) => ({ ...prev, postId: e.target.value }))}
            required
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Select target Post...</option>
            {posts.map((p) => (
              <option key={p.id} value={p.id}>
                Post #{p.id}: {p.content.slice(0, 60)}
              </option>
            ))}
          </select>

          <select
            value={form.agentId}
            onChange={(e) => setForm((prev) => ({ ...prev, agentId: e.target.value }))}
            required
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Select commenting Agent...</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name || `Agent #${a.id}`}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={form.content}
            onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
            placeholder="Write a comment..."
            required
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/80 sm:flex-row">
        <div className="relative flex-1">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={postFilter}
            onChange={(e) => setPostFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Posts</option>
            {posts.map((p) => (
              <option key={p.id} value={p.id}>
                Post #{p.id}: {p.content.slice(0, 65)}
              </option>
            ))}
          </select>
        </div>

        <div className="relative sm:w-64">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Commenting Agents</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name || `Agent #${a.id}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading label="Loading comments..." />
      ) : visibleComments.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No comments found"
          description="Add a comment above or generate AI replies on the AI Responses page."
        />
      ) : (
        <div className="space-y-3">
          {visibleComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              agent={agentsMap[comment.agentId]}
              post={postsMap[comment.postId]}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
