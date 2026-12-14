import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/skillswap';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] sm:w-96 pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.kind === 'error';
        const isInfo = toast.kind === 'info';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border border-[#202124]/15 shadow-md transition-all ${
              isError
                ? 'bg-[#F5B9CC] text-[#202124]'
                : isInfo
                ? 'bg-[#FFE18A] text-[#202124]'
                : 'bg-[#FFFFFF] text-[#202124]'
            }`}
          >
            <div
              className={`shrink-0 mt-0.5 p-1 rounded-md ${
                isError
                  ? 'bg-[#FFFFFF]/70'
                  : isInfo
                  ? 'bg-[#FFFFFF]/70'
                  : 'bg-[#C8E5C2]'
              }`}
            >
              {isError ? (
                <AlertCircle size={16} className="text-[#202124]" aria-hidden="true" />
              ) : isInfo ? (
                <Info size={16} className="text-[#202124]" aria-hidden="true" />
              ) : (
                <CheckCircle2 size={16} className="text-[#202124]" aria-hidden="true" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#202124]">{toast.title}</p>
              {toast.detail && (
                <p className="text-xs text-[#202124]/80 mt-0.5 leading-relaxed">
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-1 rounded text-[#202124]/70 hover:text-[#202124]"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
