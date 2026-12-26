import { AlertTriangle, Database, ExternalLink } from 'lucide-react';

export default function SetupBanner({ compact = false }) {
  return (
    <div
      role="alert"
      className="toon-panel rounded-2xl bg-[#ffedd5] p-4 text-[#13172b] dark:bg-[#3f2014] dark:text-[#fbf5e8]"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#ff6b35]" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-extrabold">Supabase environment variables are not configured</p>
          <p className="mt-1 text-xs font-medium leading-relaxed opacity-90">
            Add <code className="rounded border border-[#13172b]/20 bg-white/70 px-1 py-0.5 font-mono dark:bg-black/30">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded border border-[#13172b]/20 bg-white/70 px-1 py-0.5 font-mono dark:bg-black/30">VITE_SUPABASE_ANON_KEY</code>{' '}
            to your <code className="rounded border border-[#13172b]/20 bg-white/70 px-1 py-0.5 font-mono dark:bg-black/30">.env</code> file
            (or Vercel Project Environment Variables), then run{' '}
            <code className="rounded border border-[#13172b]/20 bg-white/70 px-1 py-0.5 font-mono dark:bg-black/30">supabase/schema.sql</code>{' '}
            in the Supabase SQL Editor.
          </p>
          {!compact && (
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1">
                <Database className="h-3.5 w-3.5" />
                See <code>.env.example</code> &amp; <code>README.md</code>
              </span>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#2563eb] underline dark:text-[#67e8f9]"
              >
                Open Supabase Dashboard
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
