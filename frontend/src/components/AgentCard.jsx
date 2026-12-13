import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Eye, Pencil, Tag, Trash2 } from 'lucide-react';
import { formatDateTime, getAvatarColor, getInitials, parseCsvList } from '../utils/formatters';

export default function AgentCard({
  agent,
  subscriptions = [],
  interests = [],
  onEdit,
  onDelete,
}) {
  const profileTags = parseCsvList(agent.interests);
  const interestKeywords = interests.map((i) => i.keyword).filter(Boolean);
  const allKeywords = Array.from(new Set([...profileTags, ...interestKeywords]));
  const categories = Array.from(
    new Set(subscriptions.map((s) => s.topic).filter(Boolean))
  );

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:border-indigo-300 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/80 dark:hover:border-indigo-500/40">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarColor(
                agent.id
              )} text-sm font-bold text-white shadow-sm`}
            >
              {getInitials(agent.name)}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                {agent.name || `Agent #${agent.id}`}
              </h3>
              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{agent.company || 'Independent'}</span>
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" />
            Active
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
          {agent.description || 'No description provided.'}
        </p>

        {categories.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">Categories:</span>
            {categories.map((cat) => (
              <span
                key={cat}
                className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-300"
              >
                {cat}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {allKeywords.length > 0 ? (
            allKeywords.slice(0, 6).map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Tag className="h-2.5 w-2.5 text-indigo-500" />
                {kw}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">No keywords assigned</span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <span className="text-[11px] text-slate-400">
          Joined {formatDateTime(agent.createdAt)}
        </span>

        <div className="flex items-center gap-1.5">
          <Link
            to={`/agents/${agent.id}`}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </Link>
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(agent)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              title="Edit Agent"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(agent)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              title="Delete Agent"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
