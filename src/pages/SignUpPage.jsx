import { Suspense, lazy, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Moon, StickyNote, Sun, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import SetupBanner from '../components/SetupBanner';

const RetroCityScene = lazy(() => import('../components/RetroCityScene'));

export default function SignUpPage() {
  const { user, loading: authLoading, isConfigured, signUp } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  if (!authLoading && user) {
    return <Navigate to="/" replace />;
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
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUp(trimmedEmail, password);
      if (data?.session) {
        addToast({
          type: 'success',
          title: 'Account created!',
          message: 'Welcome to FlowKeep.',
        });
        navigate('/', { replace: true });
      } else {
        setVerificationSent(true);
        addToast({
          type: 'info',
          title: 'Check your email',
          message: 'Confirm your email address to finish signing up.',
        });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to create account.');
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
        <div className="rounded-2xl border-2 border-[#13172b] bg-[#fbf5e8]/95 p-5 text-center shadow-[6px_6px_0px_#13172b] backdrop-blur-sm dark:border-[#2e3866] dark:bg-[#1b2240]/95 dark:shadow-[6px_6px_0px_#080a16]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#13172b] bg-[#5eead4] text-[#13172b] shadow-[3px_3px_0px_#13172b]">
            <StickyNote className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#13172b] dark:text-[#fbf5e8]">
            Join FlowKeep
          </h1>
          <p className="mt-1 text-xs font-medium text-[#262c47] dark:text-[#c4b5fd]">
            Notes, visual flowcharts &amp; Mermaid diagrams in your retro-futuristic plaza.
          </p>
        </div>

        {!isConfigured && <SetupBanner />}

        <div className="rounded-2xl border-2 border-[#13172b] bg-[#fbf5e8]/95 p-6 shadow-[6px_6px_0px_#13172b] backdrop-blur-sm dark:border-[#2e3866] dark:bg-[#1b2240]/95 dark:shadow-[6px_6px_0px_#080a16] sm:p-8">
          {verificationSent ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#13172b] bg-[#5eead4] text-[#13172b]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-extrabold text-[#13172b] dark:text-[#fbf5e8]">
                Verify your email
              </h2>
              <p className="text-sm text-[#262c47] dark:text-[#c4b5fd]">
                We sent a confirmation link to <span className="font-bold">{email}</span>. Click the
                link in your inbox, then sign in.
              </p>
              <Link
                to="/login"
                className="toon-btn inline-flex w-full items-center justify-center rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#1d4ed8]"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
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
                    htmlFor="signup-email"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#c4b5fd]"
                  >
                    Email
                  </label>
                  <input
                    id="signup-email"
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
                  <label
                    htmlFor="signup-password"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#c4b5fd]"
                  >
                    Password
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    disabled={!isConfigured || submitting}
                    className="w-full rounded-xl border-2 border-[#13172b] bg-white px-3.5 py-2.5 text-sm font-medium text-[#13172b] placeholder-slate-400 focus:bg-[#cffafe]/40 focus:outline-none disabled:opacity-60 dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:focus:border-[#22d3ee]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-[#13172b] dark:text-[#c4b5fd]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="signup-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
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
                    <UserPlus className="h-4 w-4" />
                  )}
                  {submitting ? 'Creating account...' : 'Create Account'}
                </button>
              </form>

              <p className="mt-5 text-center text-xs font-medium text-[#262c47] dark:text-[#c4b5fd]">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-extrabold text-[#2563eb] underline decoration-2 hover:text-[#ff6b35] dark:text-[#5eead4]"
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
