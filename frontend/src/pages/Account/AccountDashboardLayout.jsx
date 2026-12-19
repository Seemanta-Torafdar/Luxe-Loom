import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Truck,
  User,
} from 'lucide-react';
import { useAuth, useStore, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { cn } from '@/utils/cn';

export function AccountDashboardLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!isAuthenticated) {
    return (
      <div className="container py-16 max-w-lg text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-forest">Customer Dashboard</h1>
        <p className="text-sm text-charcoal/70">
          Please sign in to access your Luxe & Loom orders, shipment tracking, saved addresses, and
          profile.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link to="/login">Sign In</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/register">Create Account</Link>
          </Button>
        </div>
      </div>
    );
  }

  const menu = [
    { to: '/account', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/account/orders', label: 'My Orders', icon: Package },
    { to: '/account/tracking', label: 'Order Tracking', icon: Truck },
    { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
    { to: '/account/addresses', label: 'My Addresses', icon: MapPin },
    { to: '/account/profile', label: 'My Profile', icon: User },
    {
      to: '/account/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
  ];

  const handleLogout = () => {
    logout();
    showToast({ title: 'Signed Out', description: 'See you again soon.', type: 'info' });
    navigate('/login');
  };

  return (
    <div className="container py-6 sm:py-10 space-y-6">
      <Breadcrumb items={[{ label: 'Customer Account' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 rounded-2xl border border-borderGray bg-ivory/60 p-4 space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 border border-borderGray">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emeraldBrand text-white font-bold text-base">
              {user.name?.charAt(0) || 'A'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-forest">{user.name}</p>
              <p className="truncate text-xs text-charcoal/60">{user.email}</p>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {menu.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0',
                      isActive
                        ? 'bg-emeraldBrand text-white shadow-sm'
                        : 'text-charcoal/80 hover:bg-white hover:text-forest'
                    )
                  }
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="rounded-full bg-tangerine px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 lg:mt-2 lg:border-t lg:border-borderGray lg:pt-3"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
