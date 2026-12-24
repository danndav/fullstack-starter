'use client';

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useEffect } from 'react';

import type { Notification as NotificationType } from './notifications-store';

const icons = {
  info: <Info className="size-5 text-accent" aria-hidden="true" />,
  success: <CircleCheck className="size-5 text-green-600" aria-hidden="true" />,
  warning: <TriangleAlert className="size-5 text-amber-500" aria-hidden="true" />,
  error: <CircleAlert className="size-5 text-destructive" aria-hidden="true" />,
};

export type NotificationProps = {
  notification: NotificationType;
  onDismiss: (id: string) => void;
  /** Auto-dismiss after this many ms. 0 keeps it until closed. */
  duration?: number;
};

export const Notification = ({
  notification: { id, type, title, message },
  onDismiss,
  duration = 6000,
}: NotificationProps) => {
  useEffect(() => {
    if (!duration) return;
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [duration, id, onDismiss]);

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-label={title}
      className="pointer-events-auto flex w-full max-w-sm gap-3 rounded-lg border border-border bg-background p-4 shadow-lg"
    >
      {icons[type]}
      <div className="flex-1">
        <p className="text-sm font-medium">{title}</p>
        {message ? <p className="mt-1 text-sm text-muted-foreground">{message}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        className="text-muted-foreground hover:text-foreground"
      >
        <span className="sr-only">Close</span>
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
};
