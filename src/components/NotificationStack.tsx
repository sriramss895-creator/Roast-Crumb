import { useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import type { AppNotification } from '../domain/types';

interface NotificationStackProps {
  notifications: AppNotification[];
  onDismiss: (id: string) => void;
  onMarkRead: (id: string) => void;
}

export function NotificationStack({
  notifications,
  onDismiss,
  onMarkRead,
}: NotificationStackProps) {
  const latestUnread = notifications.find((n) => !n.read);

  useEffect(() => {
    if (!latestUnread) return;
    const timer = window.setTimeout(() => {
      onMarkRead(latestUnread.id);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [latestUnread, onMarkRead]);

  if (!latestUnread) return null;

  return (
    <aside
      aria-label="Active notifications"
      className="fixed bottom-20 right-4 z-30 w-[calc(100vw-2rem)] max-w-sm md:bottom-6"
    >
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-[#E4E7E4] bg-white p-3.5 shadow-lg"
      >
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFF2EF] text-[#1B4D3E]">
          <Bell className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#141715]">{latestUnread.title}</p>
          <p className="mt-0.5 text-xs text-[#555D57]">{latestUnread.body}</p>
          <button
            type="button"
            onClick={() => onMarkRead(latestUnread.id)}
            className="mt-2 text-xs font-medium text-[#1B4D3E] hover:underline"
          >
            Acknowledge
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(latestUnread.id)}
          aria-label={`Dismiss notification ${latestUnread.title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#555D57] hover:bg-[#EFF2EF] hover:text-[#141715]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
