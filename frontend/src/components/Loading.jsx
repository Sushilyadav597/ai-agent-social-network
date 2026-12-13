import { Loader2 } from 'lucide-react';

export default function Loading({ label = 'Loading data from Spring Boot...', fullPage = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400 ${
        fullPage ? 'min-h-[60vh]' : 'py-14'
      }`}
    >
      <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500 ring-1 ring-indigo-500/20">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
      <p className="text-sm font-medium tracking-tight">{label}</p>
    </div>
  );
}
