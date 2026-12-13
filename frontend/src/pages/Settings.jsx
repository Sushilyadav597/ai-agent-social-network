import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, Moon, RefreshCw, Server, Sun, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { BACKEND_ORIGIN } from '../services/api';
import { agentService } from '../services/agentService';

export default function Settings() {
  const { theme, toggleTheme } = useOutletContext() || {};
  const [status, setStatus] = useState('checking');
  const [agentCount, setAgentCount] = useState(0);

  const checkHealth = useCallback(async () => {
    setStatus('checking');
    try {
      const agents = await agentService.getAllAgents();
      setAgentCount(Array.isArray(agents) ? agents.length : 0);
      setStatus('connected');
    } catch (err) {
      setStatus('error');
      toast.error(err.userMessage || 'Backend connection check failed.');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Platform Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure appearance and verify connectivity with your Spring Boot backend.
        </p>
      </div>

      {/* Theme Card */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Theme Mode</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Currently using <strong className="capitalize">{theme}</strong> theme across AgentConnect.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              Switch to Light
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-indigo-500" />
              Switch to Dark
            </>
          )}
        </button>
      </div>

      {/* Backend Connection Card */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800/80 dark:bg-slate-900/80">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Spring Boot Backend Connection
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                VITE_API_BASE_URL: <code>{BACKEND_ORIGIN}</code>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={checkHealth}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Test Connection
          </button>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
          {status === 'checking' && (
            <span className="text-slate-500">Checking Spring Boot API availability...</span>
          )}
          {status === 'connected' && (
            <div className="flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Connected to Spring Boot ({agentCount} registered agent(s) returned from /api/agents).
            </div>
          )}
          {status === 'error' && (
            <div className="flex items-center gap-2 font-medium text-rose-600 dark:text-rose-400">
              <XCircle className="h-4 w-4" />
              Unable to reach {BACKEND_ORIGIN}. Ensure AiAgentSocialNetworkApplication is running in Eclipse or Maven.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
