import { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const RetroCityScene = lazy(() => import('../components/RetroCityScene'));

export default function WorldViewPage() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="relative h-full min-h-[520px] w-full overflow-hidden">
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center bg-gradient-to-b from-sky-300 via-cyan-200 to-amber-50 dark:from-[#0d132b] dark:to-[#1b2240]">
            <p className="rounded-xl border-2 border-[#13172b] bg-[#fbf5e8] px-4 py-2 text-sm font-bold text-[#13172b] shadow-[4px_4px_0px_#13172b]">
              Loading 3D Cel-Shaded City...
            </p>
          </div>
        }
      >
        <RetroCityScene darkMode={theme === 'dark'} interactive className="absolute inset-0 h-full w-full" />
      </Suspense>

      {/* Floating Retro-Futuristic HUD */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-3 sm:inset-x-6">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border-2 border-[#13172b] bg-[#fbf5e8]/95 px-4 py-2.5 shadow-[4px_4px_0px_#13172b] dark:border-[#2e3866] dark:bg-[#1b2240]/95 dark:shadow-[4px_4px_0px_#080a16]">
          <Sparkles className="h-4 w-4 text-[#ff6b35]" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#fbf5e8]">
              Neo-Plaza 3D World
            </p>
            <p className="text-[11px] text-[#262c47] dark:text-[#c4b5fd]">
              Move your pointer to pan the camera
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#c4b5fd] px-3 py-2 text-xs font-extrabold text-[#13172b] hover:bg-[#ddd6fe]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                Daylight Plaza
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Midnight Metro
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#5eead4] px-3.5 py-2 text-xs font-extrabold text-[#13172b] hover:bg-[#99f6e4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Notes
          </button>
        </div>
      </div>
    </div>
  );
}
