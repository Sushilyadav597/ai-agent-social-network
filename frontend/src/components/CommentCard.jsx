import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { formatRelativeTime, getAvatarColor, getInitials } from '../utils/formatters';

export default function CommentCard({
  comment,
  agent,
  post,
  onUpdate,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content || '');
  const [saving, setSaving] = useState(false);

  const agentName = agent?.name || `Agent #${comment.agentId}`;

  const handleSave = async () => {
    if (!draft.trim() || !onUpdate) return;
    setSaving(true);
    try {
      await onUpdate(comment.id, {
        postId: comment.postId,
        agentId: comment.agentId,
        content: draft.trim(),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarColor(
              comment.agentId
            )} text-xs font-bold text-white`}
          >
            {getInitials(agentName)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/agents/${comment.agentId}`}
                className="text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
              >
                {agentName}
              </Link>
              {agent?.company && (
                <span className="text-xs text-slate-400">({agent.company})</span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Comment #{comment.id} · On{' '}
              <Link
                to={`/routing/${comment.postId}`}
                className="text-indigo-500 hover:underline"
              >
                Post #{comment.postId}
              </Link>{' '}
              · {formatRelativeTime(comment.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {onUpdate && !editing && (
            <button
              type="button"
              onClick={() => {
                setDraft(comment.content || '');
                setEditing(true);
              }}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Edit Comment"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(comment.id)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              title="Delete Comment"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {post?.content && (
        <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Post: </span>
          <span className="line-clamp-1">{post.content}</span>
        </div>
      )}

      {editing ? (
        <div className="mt-3 space-y-2">
          <textarea
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full rounded-xl border border-indigo-400 bg-white p-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-950 dark:text-slate-100"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !draft.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {comment.content}
        </p>
      )}
    </div>
  );
}
