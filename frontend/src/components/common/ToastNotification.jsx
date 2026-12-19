import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '@/hooks';
import { cn } from '@/utils/cn';

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertCircle,
  error: AlertCircle,
};

const STYLES = {
  success: 'border-emeraldBrand/30 bg-white text-charcoal',
  info: 'border-forest/20 bg-white text-charcoal',
  warning: 'border-tangerine/40 bg-tangerine-50 text-charcoal',
  error: 'border-red-300 bg-red-50 text-red-900',
};

export function ToastNotification() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="pointer-events-none fixed bottom-20 md:bottom-6 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] || CheckCircle2;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-elevated',
                STYLES[toast.type] || STYLES.success
              )}
            >
              <Icon
                className={cn(
                  'mt-0.5 h-5 w-5 shrink-0',
                  toast.type === 'success' && 'text-emeraldBrand',
                  toast.type === 'info' && 'text-forest',
                  toast.type === 'warning' && 'text-tangerine',
                  toast.type === 'error' && 'text-red-600'
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-charcoal/70 line-clamp-2">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-lg p-1 text-charcoal/45 hover:bg-softGray hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
