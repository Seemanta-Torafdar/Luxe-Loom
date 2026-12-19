import { NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Calculator,
  ClipboardList,
  CreditCard,
  DollarSign,
  DownloadCloud,
  ExternalLink,
  FolderTree,
  Image,
  Layers,
  LayoutDashboard,
  MessageSquareQuote,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  TicketPercent,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const ADMIN_NAV_GROUPS = [
  {
    label: 'Core',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Catalog & Sourcing',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package, end: true },
      { to: '/admin/products/add', label: 'Add Product', icon: PlusCircle },
      { to: '/admin/import', label: 'Import Product', icon: DownloadCloud },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree },
      { to: '/admin/brands', label: 'Brands', icon: Award },
      { to: '/admin/variants', label: 'Product Variants', icon: Layers },
    ],
  },
  {
    label: 'Operations & Logistics',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
      { to: '/admin/shipments', label: 'Shipments', icon: Truck },
      { to: '/admin/requests', label: 'Product Requests', icon: ClipboardList },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/payments', label: 'Payments', icon: CreditCard },
    ],
  },
  {
    label: 'Rates & Merchandising',
    items: [
      { to: '/admin/currency', label: 'Currency Management', icon: DollarSign },
      { to: '/admin/pricing', label: 'Pricing Management', icon: Calculator },
      { to: '/admin/shipping', label: 'Shipping Management', icon: Activity },
      { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
      { to: '/admin/banners', label: 'Banners', icon: Image },
      { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function SidebarContent({ onNavigate }) {
  const { pathname } = useLocation();

  return (
    <div className="flex h-full flex-col bg-forest text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2.5">
          <img src="/icons/logo-mark.svg" alt="Luxe & Loom" className="h-9 w-9 rounded-xl" />
          <div>
            <span className="block font-serif text-lg font-bold leading-none text-white">
              Luxe & Loom
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-tangerine">
              Admin Console
            </span>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-white/45 mb-1.5">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.end
                  ? pathname === item.to
                  : pathname === item.to || pathname.startsWith(`${item.to}/`);

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={cn(
                      'relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors',
                      isActive ? 'text-white font-semibold' : 'text-white/75 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="admin-sidebar-active"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-emeraldBrand shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0 text-tangerine/90" />
                    <span className="relative z-10 truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-xs font-semibold text-white hover:bg-tangerine transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>View Storefront</span>
        </Link>
      </div>
    </div>
  );
}

export function DashboardSidebar({ mobileOpen, onClose }) {
  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-borderGray bg-forest sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-[80] w-72 shadow-elevated lg:hidden"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin sidebar"
                className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-white/75 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
