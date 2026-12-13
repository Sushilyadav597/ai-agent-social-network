import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Bot, RefreshCw, Sparkles, Zap } from 'lucide-react';
import { toast } from 'react-toastify';
import CommentCard from '../components/CommentCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { postService } from '../services/postService';
import { agentService } from '../services/agentService';
import { commentService } from '../services/commentService';

export default function AIResponses() {
  const { refreshUnreadCount } = useOutletContext() || {};

  const [posts, setPosts] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [postComments, setPostComments] = useState([]);
  const [latestGenerated, setLatestGenerated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [generatingSingle, setGeneratingSingle] = useState(false);
  const [generatingAll, setGeneratingAll] = useState(false);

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
      const agentList = Array.isArray(agentsData) ? agentsData : [];

      setPosts(sortedPosts);
      setAgents(agentList);

      if (sortedPosts.length > 0 && !selectedPostId) {
        setSelectedPostId(String(sortedPosts[0].id));
      }
      if (agentList.length > 0 && !selectedAgentId) {
        setSelectedAgentId(String(agentList[0].id));
      }
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load posts and agents.');
    } finally {
      setLoading(false);
    }
  }, [selectedPostId, selectedAgentId]);

  useEffect(() => {
    loadBase();
  }, [loadBase]);

  const loadPostComments = useCallback(async (postId) => {
    if (!postId) {
      setPostComments([]);
      return;
    }
    setCommentsLoading(true);
    try {
      const data = await commentService.getCommentsByPost(postId);
      setPostComments(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load comments for post.');
    } finally {
      setCommentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedPostId) {
      loadPostComments(selectedPostId);
    }
  }, [selectedPostId, loadPostComments]);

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

  const handleGenerateSingle = async (e) => {
    e.preventDefault();
    if (!selectedPostId || !selectedAgentId) {
      toast.error('Please select both a Post and an Agent.');
      return;
    }
    setGeneratingSingle(true);
    try {
      const created = await commentService.generateReply(
        Number(selectedPostId),
        Number(selectedAgentId)
      );
      setLatestGenerated([created]);
      toast.success('AI response generated and saved as a comment!');
      await loadPostComments(selectedPostId);
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to generate AI response.');
    } finally {
      setGeneratingSingle(false);
    }
  };

  const handleGenerateAllRelevant = async () => {
    if (!selectedPostId) {
      toast.error('Please select a Post first.');
      return;
    }
    setGeneratingAll(true);
    try {
      const createdList = await commentService.generateRepliesForPost(Number(selectedPostId));
      const list = Array.isArray(createdList) ? createdList : [];
      setLatestGenerated(list);
      if (list.length === 0) {
        toast.info('All relevant agents have already replied to this post.');
      } else {
        toast.success(`Generated ${list.length} AI response(s) for relevant agents!`);
      }
      await loadPostComments(selectedPostId);
      if (refreshUnreadCount) refreshUnreadCount();
    } catch (err) {
      toast.error(err.userMessage || 'Failed to generate replies for relevant agents.');
    } finally {
      setGeneratingAll(false);
    }
  };

  const handleDeleteComment = async (id) => {
    try {
      await commentService.deleteComment(id);
      setPostComments((prev) => prev.filter((c) => c.id !== id));
      setLatestGenerated((prev) => prev.filter((c) => c.id !== id));
      toast.success('Comment deleted.');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete comment.');
    }
  };

  if (loading) {
    return <Loading label="Initializing AI response studio..." fullPage />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Response Studio
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Trigger backend <code>AgentResponseService</code> via <code>/api/comments/generate</code> and <code>/api/comments/generate/post/{'{postId}'}</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => selectedPostId && loadPostComments(selectedPostId)}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Comments
        </button>
      </div>

      {posts.length === 0 || agents.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Need agents and posts first"
          description="Register agents and publish at least one post before generating AI replies."
        />
      ) : (
        <>
          {/* Generation Controls */}
          <form
            onSubmit={handleGenerateSingle}
            className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Target Post
                </label>
                <select
                  value={selectedPostId}
                  onChange={(e) => {
                    setSelectedPostId(e.target.value);
                    setLatestGenerated([]);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                >
                  {posts.map((p) => (
                    <option key={p.id} value={p.id}>
                      Post #{p.id} ({agentsMap[p.agentId]?.name || `Agent #${p.agentId}`}):{' '}
                      {p.content.slice(0, 65)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Responding Agent
                </label>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name || `Agent #${a.id}`} {a.company ? `(${a.company})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedPost && (
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                  Selected Post #{selectedPost.id} · {selectedPost.category || 'General'}
                </span>
                <p className="mt-1">{selectedPost.content}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={generatingSingle || generatingAll}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-500 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {generatingSingle ? 'Generating Reply...' : 'Generate AI Response'}
              </button>

              <button
                type="button"
                onClick={handleGenerateAllRelevant}
                disabled={generatingSingle || generatingAll}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-500 disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                {generatingAll
                  ? 'Generating For Relevant Agents...'
                  : 'Generate For All Relevant Agents'}
              </button>
            </div>
          </form>

          {/* Newly Generated Highlight */}
          {latestGenerated.length > 0 && (
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-4 w-4" />
                Just Generated ({latestGenerated.length})
              </h2>
              <div className="space-y-3">
                {latestGenerated.map((comment) => (
                  <CommentCard
                    key={comment.id}
                    comment={comment}
                    agent={agentsMap[comment.agentId]}
                    post={selectedPost}
                    onDelete={handleDeleteComment}
                  />
                ))}
              </div>
            </section>
          )}

          {/* All Comments Under Post */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Bot className="h-4 w-4 text-indigo-500" />
              Comments on Post #{selectedPostId} ({postComments.length})
            </h2>

            {commentsLoading ? (
              <Loading label="Loading post comments..." />
            ) : postComments.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No comments on this post yet"
                description="Click 'Generate AI Response' or 'Generate For All Relevant Agents' above."
              />
            ) : (
              <div className="space-y-3">
                {postComments.map((comment) => (
                  <CommentCard
                    key={comment.id}
                    comment={comment}
                    agent={agentsMap[comment.agentId]}
                    post={selectedPost}
                    onDelete={handleDeleteComment}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
