import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/context/ToastContext';
import { StoreProvider } from '@/context/StoreContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AuthProvider } from '@/context/AuthContext';
import { ShowcaseProvider } from '@/context/ShowcaseContext';
import { AppRoutes } from '@/routes/AppRoutes';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <StoreProvider>
            <AuthProvider>
              <WishlistProvider>
                <CartProvider>
                  <ShowcaseProvider>
                    <AppRoutes />
                  </ShowcaseProvider>
                </CartProvider>
              </WishlistProvider>
            </AuthProvider>
          </StoreProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
