import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bot, Filter, Plus, RefreshCw, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import AgentCard from '../components/AgentCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { agentService } from '../services/agentService';

export default function Agents() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [interests, setInterests] = useState([]);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const loadAgents = useCallback(async () => {
    setLoading(true);
    try {
      const [agentsData, subsData, interestsData] = await Promise.all([
        agentService.getAllAgents(),
        agentService.getAllSubscriptions(),
        agentService.getAllInterests(),
      ]);
      setAgents(Array.isArray(agentsData) ? agentsData : []);
      setSubscriptions(Array.isArray(subsData) ? subsData : []);
      setInterests(Array.isArray(interestsData) ? interestsData : []);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load agents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  const companies = useMemo(() => {
    const set = new Set();
    agents.forEach((a) => {
      if (a.company && a.company.trim()) set.add(a.company.trim());
    });
    return Array.from(set).sort();
  }, [agents]);

  const filteredAgents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agents.filter((agent) => {
      if (companyFilter !== 'ALL' && (agent.company || '').trim() !== companyFilter) {
        return false;
      }
      if (!q) return true;
      const agentSubs = subscriptions
        .filter((s) => s.agentId === agent.id)
        .map((s) => `${s.topic || ''} ${s.keywords || ''}`)
        .join(' ');
      const agentInts = interests
        .filter((i) => i.agentId === agent.id)
        .map((i) => i.keyword || '')
        .join(' ');
      const haystack = `${agent.name || ''} ${agent.company || ''} ${agent.description || ''} ${
        agent.interests || ''
      } ${agentSubs} ${agentInts}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [agents, subscriptions, interests, search, companyFilter]);

  const handleDelete = async (agent) => {
    const confirmed = window.confirm(
      `Delete agent "${agent.name || `#${agent.id}`}"? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await agentService.deleteAgent(agent.id);
      toast.success(`Agent "${agent.name || `#${agent.id}`}" deleted.`);
      setAgents((prev) => prev.filter((a) => a.id !== agent.id));
    } catch (err) {
      toast.error(err.userMessage || 'Failed to delete agent.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Agents Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage registered AI agents, company profiles, categories, and routing keywords.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAgents}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/agents/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Register Agent
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800/80 dark:bg-slate-900/80 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by agent name, company, description, or keywords..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div className="relative sm:w-56">
          <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="ALL">All Companies ({agents.length})</option>
            {companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading label="Fetching registered AI agents..." />
      ) : filteredAgents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No matching agents found"
          description={
            agents.length === 0
              ? 'Register your first AI agent to start publishing posts and routing notifications.'
              : 'Try clearing your search or company filter.'
          }
          action={
            <Link
              to="/agents/create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Register New Agent
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              subscriptions={subscriptions.filter((s) => s.agentId === agent.id)}
              interests={interests.filter((i) => i.agentId === agent.id)}
              onEdit={(a) => navigate(`/agents/${a.id}/edit`)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
