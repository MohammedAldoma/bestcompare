import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;
  const toneClasses =
    toast.tone === 'error'
      ? 'bg-rose-900 text-white border-rose-700'
      : toast.tone === 'success'
        ? 'bg-[#0b1b3a] dark:bg-slate-800 text-white border-emerald-500/50'
        : 'bg-[#0b1b3a] dark:bg-slate-800 text-white border-slate-700';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 start-5 z-[60] max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl text-sm font-medium transition-all ${toneClasses}`}
    >
      {toast.tone === 'success' ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
      ) : (
        <Info className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
      )}
      <span className="leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ms-1 text-slate-300 hover:text-white cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
