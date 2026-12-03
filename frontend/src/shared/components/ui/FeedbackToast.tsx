import { useEffect, useRef } from 'react';

export type FeedbackToastType = 'success' | 'error' | 'info';

interface FeedbackToastProps {
  message: string | null;
  type?: FeedbackToastType;
  duration?: number;
  onDismiss?: () => void;
}

const typeClasses: Record<FeedbackToastType, string> = {
  success: 'bg-emerald-600 text-white',
  error: 'border border-danger-line bg-danger-bg text-danger',
  info: 'border border-line bg-surface text-fg',
};

export function FeedbackToast({
  message,
  type = 'success',
  duration = 5000,
  onDismiss,
}: FeedbackToastProps) {
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const hasOnDismiss = typeof onDismiss === 'function';

  useEffect(() => {
    if (!message || !hasOnDismiss) return;
    const timeoutId = window.setTimeout(
      () => onDismissRef.current?.(),
      duration,
    );
    return () => window.clearTimeout(timeoutId);
  }, [duration, hasOnDismiss, message]);

  if (!message) return null;

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 rounded-lg px-4 py-3 text-sm shadow-lg transition-all ${typeClasses[type]}`}
      role={type === 'error' ? 'alert' : 'status'}
    >
      {message}
    </div>
  );
}
