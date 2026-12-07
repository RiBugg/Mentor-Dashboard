import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-14 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
      {toasts.map(toast => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isDanger = toast.type === 'danger';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border shadow-lg backdrop-blur-md text-xs font-medium transition-all transform translate-y-0 opacity-100 ${
              isSuccess
                ? 'bg-slate-900/95 dark:bg-[#070b16]/95 border-emerald-500/40 text-emerald-300'
                : isWarning
                ? 'bg-slate-900/95 dark:bg-[#070b16]/95 border-amber-500/40 text-amber-300'
                : isDanger
                ? 'bg-slate-900/95 dark:bg-[#070b16]/95 border-rose-500/40 text-rose-300'
                : 'bg-slate-900/95 dark:bg-[#070b16]/95 border-accent-blue/40 text-accent-blue'
            }`}
          >
            {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {isWarning && <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />}
            {isDanger && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {!isSuccess && !isWarning && !isDanger && <Info className="w-4 h-4 text-accent-blue shrink-0" />}

            <span className="flex-1">{toast.message}</span>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

