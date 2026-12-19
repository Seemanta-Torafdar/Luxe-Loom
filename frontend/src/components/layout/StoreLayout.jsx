import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNavigation } from '@/components/navigation/MobileNavigation';
import { ToastNotification } from '@/components/common/ToastNotification';
import { ScrollProgressBar } from '@/components/common/MotionPrimitives';

export function StoreLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <ScrollProgressBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNavigation />
      <ToastNotification />
    </div>
  );
}
