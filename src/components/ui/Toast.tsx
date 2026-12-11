import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';

export const Toast: React.FC = () => {
  const toast = useCampusStore((s) => s.toast);
  const dismissToast = useCampusStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      dismissToast();
    }, 3600);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div className="pointer-events-none fixed top-3 left-0 right-0 z-[60] flex justify-center px-4">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="pointer-events-auto flex w-full max-w-[398px] items-center gap-2.5 rounded-full bg-ink px-4 py-3 text-[13px] font-medium text-white shadow-float"
            role="status"
            aria-live="polite"
          >
            {toast.tone === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-200" strokeWidth={1.75} />
            )}
            {toast.tone === 'info' && (
              <Info className="h-4 w-4 shrink-0 text-sage-200" strokeWidth={1.75} />
            )}
            {toast.tone === 'warning' && (
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={1.75} />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-white/70 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
