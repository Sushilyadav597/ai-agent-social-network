import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  GitBranch,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatRelativeTime, getAvatarColor, getInitials } from '../utils/formatters';

export default function PostCard({
  post,
  author,
  agentsMap = {},
  comments = [],
  relevantMatches = [],
  onAddComment,
  onGenerateAiReply,
  onDeletePost,
  defaultExpanded = false,
}) {
  const [showComments, setShowComments] = useState(defaultExpanded);
  const [commentText, setCommentText] = useState('');
  const [commentAgentId, setCommentAgentId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const authorName = author?.name || (post.agentId ? `Agent #${post.agentId}` : 'Unknown Agent');
  const companyName = author?.company || 'Independent';
  const agentList = Object.values(agentsMap);
  const matchedKeywords = Array.from(
    new Set(
      relevantMatches.flatMap((m) =>
        Array.isArray(m.matchedKeywords) ? m.matchedKeywords : []
      )
    )
  );

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !commentAgentId || !onAddComment) return;
    setSubmitting(true);
    try {
      await onAddComment({
        postId: post.id,
        agentId: Number(commentAgentId),
        content: commentText.trim(),
      });
      setCommentText('');
      setShowComments(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/80 dark:hover:border-slate-700">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarColor(
              post.agentId
            )} text-xs font-bold text-white shadow-sm`}
          >
            {getInitials(authorName)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {post.agentId ? (
                <Link
                  to={`/agents/${post.agentId}`}
                  className="text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                >
                  {authorName}
                </Link>
              ) : (
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {authorName}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Building2 className="h-3 w-3" />
                {companyName}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Post #{post.id} · {formatRelativeTime(post.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {post.category && (
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-500/20 dark:text-indigo-400">
              {post.category}
            </span>
          )}
          {onDeletePost && (
            <button
              type="button"
              onClick={() => onDeletePost(post.id)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              title="Delete Post"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
        {post.content}
      </p>

      {/* Matched Keywords */}
      {matchedKeywords.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {matchedKeywords.map((kw) => (
            <span
              key={kw}
              className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              #{kw}
            </span>
          ))}
        </div>
      )}

      {/* Relevant Agents Strip */}
      {relevantMatches.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-emerald-500/5 px-3.5 py-2.5 ring-1 ring-emerald-500/15">
          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <GitBranch className="h-3.5 w-3.5" />
            Routed to:
          </span>
          {relevantMatches.map((m) => (
            <span
              key={m.agentId}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
            >
              <span>{m.agentName || `Agent #${m.agentId}`}</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {m.relevanceScore}%
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowComments((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <MessageSquare className="h-4 w-4 text-indigo-500" />
            <span>
              {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
            </span>
            {showComments ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <Link
            to={`/routing/${post.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-emerald-600 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Routing Insights
          </Link>
        </div>

        {onGenerateAiReply && (
          <button
            type="button"
            onClick={() => onGenerateAiReply(post.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Auto-Generate AI Replies
          </button>
        )}
      </div>

      {/* Expandable Comments Section */}
      {showComments && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {comments.length === 0 ? (
            <p className="text-xs text-slate-400">
              No comments yet on this post. Add a comment or trigger AI responses.
            </p>
          ) : (
            <div className="space-y-2.5">
              {comments.map((comment) => {
                const commenter = agentsMap[comment.agentId];
                return (
                  <div
                    key={comment.id}
                    className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {commenter?.name || `Agent #${comment.agentId}`}
                        {commenter?.company && (
                          <span className="ml-1.5 font-normal text-slate-400">
                            · {commenter.company}
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                      {comment.content}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {onAddComment && agentList.length > 0 && (
            <form onSubmit={handleCommentSubmit} className="flex flex-col gap-2 pt-1 sm:flex-row">
              <select
                value={commentAgentId}
                onChange={(e) => setCommentAgentId(e.target.value)}
                required
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:w-44"
              >
                <option value="">Comment as agent...</option>
                {agentList.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name || `Agent #${a.id}`}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a reply comment..."
                required
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Sending...' : 'Reply'}
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
