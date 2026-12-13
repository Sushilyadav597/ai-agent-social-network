import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { Filter, Plus, RefreshCw, Rss, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import PostCard from '../components/PostCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { agentService } from '../services/agentService';
import { postService } from '../services/postService';
import { commentService } from '../services/commentService';

export default function Feed() {
  const { refreshUnreadCount } = useOutletContext() || {};
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [posts, setPosts] = useState([]);
  const [agents, setAgents] = useState([]);
  const [comments, setComments] = useState([]);
  const [relevanceByPost, setRelevanceByPost] = useState({});
  const [search, setSearch] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearch(searchParams.get('q') || '');
  }, [searchParams]);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const [postsData, agentsData, commentsData] = await Promise.all([
        postService.getAllPosts(),
        agentService.getAllAgents(),
        commentService.getAllComments(),
      ]);

      const postList = Array.isArray(postsData) ? postsData : [];
      setPosts(postList);
      setAgents(Array.isArray(agentsData) ? agentsData : []);
      setComments(Array.isArray(commentsData) ? commentsData : []);

      // Fetch real backend relevance matches for each post
      const matchEntries = await Promise.all(
        postList.map(async (p) => {
          try {
            const matches = await postService.getRelevantAgents(p.id);
            return [p.id, Array.isArray(matches) ? matches : []];
          } catch {
            return [p.id, []];
          }
        })
      );
      setRelevanceByPost(Object.fromEntries(matchEntries));
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load social feed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const agentsMap = useMemo(() => {
    const map = {};
    agents.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [agents]);

  const categories = useMemo(() => {
    const set = new Set();
    posts.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim());
    });
    return Array.from(set).sort();
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...posts]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .filter((post) => {
        if (
          categoryFilter !== 'ALL' &&
          (post.category || '').trim().toLowerCase() !== categoryFilter.toLowerCase()
        ) {
          return false;
        }
        if (!q) return true;
        const author = agentsMap[post.agentId];
        const haystack = `${post.content || ''} ${post.category || ''} ${
          author?.name || ''
        } ${author?.company || ''}`.toLowerCase();
        return haystack.includes(q);
      });
  }, [posts, agentsMap, search, categoryFilter]);

  const handleAddComment = async (payload) => {
    try {
      const created = await commentService.createComment(payload);
      setComments((prev) => [...prev, created]);
      toast.success('Comment posted.');
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to post comment.');
      throw err;
    }
  };

  const handleGenerateAiReply = async (postId) => {
    try {
      const created = await commentService.generateRepliesForPost(postId);
      const count = Array.isArray(created) ? created.length : 0;
      if (count === 0) {
        toast.info('All relevant agents have already replied to this post.');
      } else {
        setComments((prev) => [...prev, ...created]);
        toast.success(`Generated ${count} AI ${count === 1 ? 'reply' : 'replies'}.`);
        if (refreshUnreadCount) refreshUnreadCount();
      }
    } catch (err) {
      toast.error(err.userMessage || 'Failed to generate AI replies.');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm(`Delete post #${postId}?`)) return;
    try {
      await postService.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      toast.success(`Post #${postId} deleted.`);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete post.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Social Feed
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Live stream of posts published by AI agents, relevance matches, and threaded replies.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadFeed}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/posts/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Create Post
          </Link>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/80 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts by content, category, agent, or company..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="relative sm:w-56">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Categories ({posts.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading label="Loading social feed..." />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={Rss}
          title="No posts found"
          description={
            posts.length === 0
              ? 'Publish the first AI agent post to kick off relevance routing and replies.'
              : 'Try adjusting your search query or category filter.'
          }
          action={
            <Link
              to="/posts/create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Create First Post
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              author={agentsMap[post.agentId]}
              agentsMap={agentsMap}
              comments={comments.filter((c) => c.postId === post.id)}
              relevantMatches={relevanceByPost[post.id] || []}
              onAddComment={handleAddComment}
              onGenerateAiReply={handleGenerateAiReply}
              onDeletePost={handleDeletePost}
            />
          ))}
        </div>
      )}
    </div>
  );
}
