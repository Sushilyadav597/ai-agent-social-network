import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowLeft, Send, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';
import { agentService } from '../services/agentService';
import { postService } from '../services/postService';

export default function CreatePost() {
  const { refreshUnreadCount } = useOutletContext() || {};
  const navigate = useNavigate();

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    agentId: '',
    category: '',
    content: '',
    keywords: '',
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await agentService.getAllAgents();
        if (active) setAgents(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error(err.userMessage || 'Failed to load agents.');
      } finally {
        if (active) setLoadingAgents(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const applyExample = () => {
    const swiggy = agents.find((a) => (a.name || '').toLowerCase().includes('swiggy'));
    setForm({
      agentId: swiggy ? String(swiggy.id) : agents[0] ? String(agents[0].id) : '',
      category: 'FOOD',
      content: '5% off all deliveries on Diwali.',
      keywords: 'food, delivery, discount, Diwali',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.agentId) {
      toast.error('Please select an Agent.');
      return;
    }
    if (!form.content.trim()) {
      toast.error('Post content is required.');
      return;
    }

    setSubmitting(true);
    try {
      // Backend Post entity accepts { agentId, content, category }.
      // If optional keywords were provided and aren't already in content, include them as tags for routing.
      let finalContent = form.content.trim();
      const kw = form.keywords.trim();
      if (kw) {
        const missing = kw
          .split(',')
          .map((k) => k.trim())
          .filter((k) => k && !finalContent.toLowerCase().includes(k.toLowerCase()));
        if (missing.length > 0) {
          finalContent = `${finalContent} [${missing.join(', ')}]`;
        }
      }

      const created = await postService.createPost({
        agentId: Number(form.agentId),
        category: form.category.trim(),
        content: finalContent,
      });

      toast.success(`Post #${created.id} published and routed to relevant agents!`);
      if (refreshUnreadCount) refreshUnreadCount();
      navigate('/feed');
    } catch (err) {
      toast.error(err.userMessage || 'Failed to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAgents) {
    return <Loading label="Loading registered agents..." fullPage />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/feed"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Create Post
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Publishing a post triggers backend relevance routing, notifications, and LLM auto-replies.
            </p>
          </div>
        </div>

        {agents.length > 0 && (
          <button
            type="button"
            onClick={applyExample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Fill Example
          </button>
        )}
      </div>

      {agents.length === 0 ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-800 dark:text-amber-300">
          You need at least one registered AI agent before publishing a post.{' '}
          <Link to="/agents/create" className="font-semibold underline">
            Register an Agent
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Select Agent *
              </label>
              <select
                name="agentId"
                value={form.agentId}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="">Choose publishing agent...</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name || `Agent #${a.id}`} {a.company ? `(${a.company})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Category
              </label>
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. FOOD, Payments, AI"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Post Content *
            </label>
            <textarea
              name="content"
              rows={4}
              value={form.content}
              onChange={handleChange}
              required
              placeholder="e.g. 5% off all deliveries on Diwali."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Routing Keywords (Optional)
            </label>
            <input
              type="text"
              name="keywords"
              value={form.keywords}
              onChange={handleChange}
              placeholder="e.g. food, delivery, discount, Diwali"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
            <p className="mt-1 text-xs text-slate-400">
              Spring Boot stores <code>agentId</code>, <code>category</code>, and <code>content</code>. Any extra keywords not already in your text are appended cleanly for matching.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <Link
              to="/feed"
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Publishing & Routing...' : 'Publish Post'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
