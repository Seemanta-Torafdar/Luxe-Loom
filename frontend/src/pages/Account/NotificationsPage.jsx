import { Bell, CheckCheck } from 'lucide-react';
import { useStore } from '@/hooks';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore();

  return (
    <div className="rounded-2xl border border-borderGray bg-white p-5 sm:p-6 shadow-card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderGray pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">Notifications</h1>
          <p className="text-sm text-charcoal/65">Customs clearance alerts, QC updates, and offers.</p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-4 w-4" />
          <span>Mark All Read</span>
        </Button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={cn(
              'cursor-pointer rounded-xl border p-4 transition-colors flex items-start gap-3',
              n.read ? 'border-borderGray bg-white opacity-75' : 'border-emeraldBrand/30 bg-emeraldBrand-50/40'
            )}
          >
            <div
              className={cn(
                'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                n.read ? 'bg-softGray text-charcoal/60' : 'bg-emeraldBrand text-white'
              )}
            >
              <Bell className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-forest">{n.title}</p>
                <span className="text-xs text-charcoal/50">{n.time}</span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-charcoal/75">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
