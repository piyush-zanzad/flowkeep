import { Suspense, lazy, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogIn, Moon, StickyNote, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import SetupBanner from '../components/SetupBanner';

const RetroCityScene = lazy(() => import('../components/RetroCityScene'));

export default function LoginPage() {
  const { user, loading: authLoading, isConfigured, signIn } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!authLoading && user) {
    const redirectTo = location.state?.from?.pathname || '/';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(trimmedEmail, password);
      addToast({
        type: 'success',
        title: 'Welcome back!',
        message: `Signed in as ${trimmedEmail}`,
      });
      const redirectTo = location.state?.from?.pathname || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#dff8ff] px-4 py-12 dark:bg-[#13172b]">
      <Suspense fallback={null}>
        <RetroCityScene darkMode={theme === 'dark'} className="fixed inset-0 z-0 h-full w-full" />
      </Suspense>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="toon-btn fixed right-4 top-4 z-20 rounded-xl bg-[#fbf5e8] p-2.5 text-[#13172b] hover:bg-[#5eead4] dark:bg-[#1b2240] dark:text-[#fbf5e8] dark:hover:bg-[#2563eb]"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4 text-[#ff6b35]" /> : <Moon className="h-4 w-4" />}
      </button>

      <div className="relative z-10 w-full max-w-md space-y-5">
        {/* Brand Badge */}
        <div className="rounded-2xl border-2 border-[#13172b] bg-[#fbf5e8]/95 p-5 text-center shadow-[6px_6px_0px_#13172b] backdrop-blur-sm dark:border-[#2e3866] dark:bg-[#1b2240]/95 dark:shadow-[6px_6px_0px_#080a16]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#13172b] bg-[#2563eb] text-white shadow-[3px_3px_0px_#13172b]">
            <StickyNote className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#13172b] dark:text-[#fbf5e8]">
            Sign in to FlowKeep
          </h1>
          <p className="mt-1 text-xs font-medium text-[#262c47] dark:text-[#c4b5fd]">
            3-in-1 Notes, Cel-Shaded Flowcharts &amp; Smart Reminders
          </p>
        </div>

        {!isConfigured && <SetupBanner />}

        <div className="rounded-2xl border-2 border-[#13172b] bg-[#fbf5e8]/95 p-6 shadow-[6px_6px_0px_#13172b] backdrop-blur-sm dark:border-[#2e3866] dark:bg-[#1b2240]/95 dark:shadow-[6px_6px_0px_#080a16] sm:p-8">
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border-2 border-[#13172b] bg-[#fee2e2] p-3 text-xs font-semibold text-[#991b1b] shadow-[3px_3px_0px_#13172b]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#c4b5fd]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={!isConfigured || submitting}
                className="w-full rounded-xl border-2 border-[#13172b] bg-white px-3.5 py-2.5 text-sm font-medium text-[#13172b] placeholder-slate-400 focus:bg-[#cffafe]/40 focus:outline-none disabled:opacity-60 dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:focus:border-[#22d3ee]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#c4b5fd]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-extrabold text-[#2563eb] underline decoration-2 hover:text-[#ff6b35] dark:text-[#5eead4]"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={!isConfigured || submitting}
                className="w-full rounded-xl border-2 border-[#13172b] bg-white px-3.5 py-2.5 text-sm font-medium text-[#13172b] placeholder-slate-400 focus:bg-[#cffafe]/40 focus:outline-none disabled:opacity-60 dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:focus:border-[#22d3ee]"
              />
            </div>

            <button
              type="submit"
              disabled={!isConfigured || submitting}
              className="toon-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs font-medium text-[#262c47] dark:text-[#c4b5fd]">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-extrabold text-[#2563eb] underline decoration-2 hover:text-[#ff6b35] dark:text-[#5eead4]"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
