import type { ToastState } from '../types';

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const toneClass =
    toast.type === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : toast.type === 'info'
        ? 'border-borderline bg-white text-ink'
        : 'border-emerald-200 bg-emerald-50 text-emerald-800';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 right-4 z-50 max-w-sm rounded-lg border px-4 py-3 text-sm font-medium shadow-lg transition-all ${toneClass}`}
    >
      {toast.message}
    </div>
  );
}
