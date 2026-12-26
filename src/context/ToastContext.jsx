import { createContext, useCallback, useContext, useState } from 'react';
import { BellRing, CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

let toastCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4500, onAction, actionLabel }) => {
      const id = `toast-${Date.now()}-${++toastCounter}`;
      setToasts((prev) => [...prev, { id, title, message, type, onAction, actionLabel }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const styles = {
            success:
              'bg-[#ccfbf1] text-[#13172b] dark:bg-[#113b38] dark:text-[#fbf5e8]',
            error:
              'bg-[#fee2e2] text-[#13172b] dark:bg-[#3f1620] dark:text-[#fbf5e8]',
            reminder:
              'bg-[#ffedd5] text-[#13172b] dark:bg-[#3f2014] dark:text-[#fbf5e8]',
            info: 'bg-[#fbf5e8] text-[#13172b] dark:bg-[#1b2240] dark:text-[#fbf5e8]',
          }[toast.type || 'info'];

          const Icon =
            {
              success: CheckCircle2,
              error: AlertCircle,
              reminder: BellRing,
              info: Info,
            }[toast.type || 'info'] || Info;

          const iconColor =
            {
              success: 'text-[#059669] dark:text-[#5eead4]',
              error: 'text-[#dc2626] dark:text-[#f87171]',
              reminder: 'text-[#ff6b35]',
              info: 'text-[#2563eb] dark:text-[#67e8f9]',
            }[toast.type || 'info'] || 'text-[#2563eb]';

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border-2 border-[#13172b] p-3.5 shadow-[4px_4px_0px_#13172b] transition-all dark:border-[#2e3866] dark:shadow-[4px_4px_0px_#080a16] ${styles}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
              <div className="min-w-0 flex-1">
                {toast.title && <p className="text-sm font-extrabold">{toast.title}</p>}
                {toast.message && (
                  <p className="mt-0.5 text-xs opacity-85">{toast.message}</p>
                )}
                {toast.onAction && toast.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.onAction();
                      dismissToast(toast.id);
                    }}
                    className="toon-btn mt-2 inline-flex items-center rounded-lg bg-[#2563eb] px-2.5 py-1 text-xs font-extrabold text-white hover:bg-[#1d4ed8]"
                  >
                    {toast.actionLabel}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 opacity-70 hover:bg-black/10 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
