import { Link, Route, Routes } from 'react-router-dom';
import { StoreLayout } from '@/components/layout/StoreLayout';
import { HomePage } from '@/pages/Home/HomePage';
import { AllProductsPage } from '@/pages/Products/AllProductsPage';
import { CategoriesPage } from '@/pages/Categories/CategoriesPage';
import { ProductDetailsPage } from '@/pages/ProductDetails/ProductDetailsPage';
import { SearchResultsPage } from '@/pages/Search/SearchResultsPage';
import { CartPage } from '@/pages/Cart/CartPage';
import { CheckoutPage } from '@/pages/Checkout/CheckoutPage';
import { LoginPage } from '@/pages/Auth/LoginPage';
import { RegisterPage } from '@/pages/Auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/Auth/ForgotPasswordPage';
import { AccountDashboardLayout } from '@/pages/Account/AccountDashboardLayout';
import { AccountOverviewPage } from '@/pages/Account/AccountOverviewPage';
import { UserProfilePage } from '@/pages/Account/UserProfilePage';
import { AddressesPage } from '@/pages/Account/AddressesPage';
import { NotificationsPage } from '@/pages/Account/NotificationsPage';
import { MyOrdersPage } from '@/pages/Orders/MyOrdersPage';
import { OrderDetailsPage } from '@/pages/Orders/OrderDetailsPage';
import { ShipmentTrackingPage } from '@/pages/Tracking/ShipmentTrackingPage';
import { WishlistPage } from '@/pages/Wishlist/WishlistPage';
import { RequestProductPage } from '@/pages/RequestProduct/RequestProductPage';
import { AboutPage } from '@/pages/About/AboutPage';
import { ContactPage } from '@/pages/Contact/ContactPage';
import { FAQPage } from '@/pages/FAQ/FAQPage';
import { PrivacyPolicyPage } from '@/pages/Legal/PrivacyPolicyPage';
import { TermsPage } from '@/pages/Legal/TermsPage';
import { AdminRoutes } from '@/admin/routes/AdminRoutes';
import { Button } from '@/components/ui/button';

function NotFoundPage() {
  return (
    <div className="container py-20 text-center space-y-4">
      <span className="text-xs font-bold uppercase tracking-widest text-tangerine-600">404</span>
      <h1 className="font-serif text-4xl font-bold text-forest">Page Not Found</h1>
      <p className="text-sm text-charcoal/70 max-w-md mx-auto">
        The route you visited could not be located on Luxe & Loom.
      </p>
      <Button asChild>
        <Link to="/">Return to Homepage</Link>
      </Button>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Separate Admin Dashboard Layout */}
      <Route path="/admin/*" element={<AdminRoutes />} />

      {/* Customer Storefront Layout */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<AllProductsPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:slug" element={<CategoriesPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/track" element={<ShipmentTrackingPage />} />
        <Route path="/track/:trackingId" element={<ShipmentTrackingPage />} />
        <Route path="/request-product" element={<RequestProductPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        {/* Customer Dashboard Nested Routes */}
        <Route path="/account" element={<AccountDashboardLayout />}>
          <Route index element={<AccountOverviewPage />} />
          <Route path="orders" element={<MyOrdersPage />} />
          <Route path="orders/:orderId" element={<OrderDetailsPage />} />
          <Route path="tracking" element={<ShipmentTrackingPage embedded />} />
          <Route path="wishlist" element={<WishlistPage embedded />} />
          <Route path="addresses" element={<AddressesPage />} />
          <Route path="profile" element={<UserProfilePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
