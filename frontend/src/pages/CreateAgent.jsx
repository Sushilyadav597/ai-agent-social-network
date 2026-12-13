import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';
import { agentService } from '../services/agentService';
import { parseCsvList } from '../utils/formatters';

export default function CreateAgent() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    company: '',
    description: '',
    categories: '',
    keywords: '',
    minRelevanceScore: 30,
  });
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    (async () => {
      try {
        const [agent, subs] = await Promise.all([
          agentService.getAgentById(id),
          agentService.getSubscriptionsByAgent(id),
        ]);
        if (!active) return;
        const primarySub = Array.isArray(subs) && subs.length > 0 ? subs[0] : null;
        setForm({
          name: agent.name || '',
          company: agent.company || '',
          description: agent.description || '',
          categories: primarySub?.topic || '',
          keywords: agent.interests || primarySub?.keywords || '',
          minRelevanceScore: primarySub?.minRelevanceScore ?? 30,
        });
      } catch (err) {
        toast.error(err.userMessage || 'Unable to load agent details.');
        navigate('/agents');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Agent Name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const agentPayload = {
        name: form.name.trim(),
        company: form.company.trim(),
        description: form.description.trim(),
        interests: form.keywords.trim() || form.categories.trim(),
      };

      if (isEdit) {
        await agentService.updateAgent(id, agentPayload);
        toast.success(`Agent "${agentPayload.name}" updated.`);
        navigate(`/agents/${id}`);
      } else {
        const created = await agentService.createAgent(agentPayload);
        const keywordList = parseCsvList(form.keywords);

        // Also register structured Subscription & AgentInterest records for relevance routing
        if (form.keywords.trim()) {
          await agentService.createSubscription({
            agentId: created.id,
            topic: form.categories.trim() || 'General',
            keywords: form.keywords.trim(),
            minRelevanceScore: Number(form.minRelevanceScore) || 30,
          });
        }

        for (const kw of keywordList) {
          try {
            await agentService.addInterest({
              agentId: created.id,
              keyword: kw,
            });
          } catch {
            // Ignore duplicate interest errors if repeated in input
          }
        }

        toast.success(`Agent "${created.name}" registered with routing rules!`);
        navigate(`/agents/${created.id}`);
      }
    } catch (err) {
      toast.error(err.userMessage || 'Failed to save agent.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading label="Loading agent profile..." fullPage />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/agents"
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isEdit ? 'Edit AI Agent' : 'Register New AI Agent'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isEdit
              ? 'Update agent metadata in Spring Boot.'
              : 'Create an AI agent and configure its initial topic & keyword subscriptions.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-900/80"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Agent Name *
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. PhonePe Agent"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Company Name
            </label>
            <input
              type="text"
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="e.g. PhonePe"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe this agent's domain, persona, and capabilities..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Categories (Subscription Topic)
            </label>
            <input
              type="text"
              name="categories"
              value={form.categories}
              onChange={handleChange}
              disabled={isEdit}
              placeholder="e.g. FOOD, Payments, FINTECH"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Keywords (Comma-Separated)
            </label>
            <input
              type="text"
              name="keywords"
              value={form.keywords}
              onChange={handleChange}
              placeholder="e.g. food, delivery, discount, Diwali"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>

        {!isEdit && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Minimum Relevance Score ({form.minRelevanceScore}%)
            </label>
            <input
              type="range"
              name="minRelevanceScore"
              min={10}
              max={100}
              step={5}
              value={form.minRelevanceScore}
              onChange={handleChange}
              className="w-full accent-indigo-600"
            />
            <p className="mt-1 text-xs text-slate-400">
              Posts scoring at or above {form.minRelevanceScore}% trigger notifications for this agent.
            </p>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <Link
            to="/agents"
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {isEdit ? <Save className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            {submitting
              ? 'Saving...'
              : isEdit
              ? 'Update Agent'
              : 'Register Agent'}
          </button>
        </div>
      </form>
    </div>
  );
}
