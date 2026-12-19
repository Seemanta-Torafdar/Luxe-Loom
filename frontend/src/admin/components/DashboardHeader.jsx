import { Link } from 'react-router-dom';
import { Bell, DownloadCloud, ExternalLink, Menu } from 'lucide-react';
import { useStore } from '@/hooks';
import { CurrencyBadge } from '@/components/common/CurrencyBadge';
import { Button } from '@/components/ui/button';

export function DashboardHeader({ onOpenSidebar }) {
  const { notifications } = useStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-borderGray bg-white/95 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open admin menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray text-charcoal hover:border-emeraldBrand lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <p className="text-sm font-bold text-forest leading-none">
            Luxe & Loom Operations
          </p>
          <p className="text-[11px] text-charcoal/55 mt-0.5 hidden sm:block">
            China Sourcing · Currency Control · Bangladesh Fulfillment
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link to="/admin/currency" className="hidden sm:inline-flex">
          <CurrencyBadge />
        </Link>

        <Button asChild size="sm" variant="tangerine" className="hidden md:inline-flex">
          <Link to="/admin/import">
            <DownloadCloud className="h-4 w-4" />
            <span>Import Product</span>
          </Link>
        </Button>

        <Link
          to="/admin/notifications"
          aria-label="Admin notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-borderGray text-charcoal hover:border-emeraldBrand"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-tangerine px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </Link>

        <Button asChild size="sm" variant="outline">
          <Link to="/">
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Storefront</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
