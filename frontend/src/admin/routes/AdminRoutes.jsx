import { Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/admin/layouts/AdminLayout';
import { AdminDashboardPage } from '@/admin/pages/Dashboard/AdminDashboardPage';
import { AdminProductsPage } from '@/admin/pages/Products/AdminProductsPage';
import { AdminProductFormPage } from '@/admin/pages/Products/AdminProductFormPage';
import { AdminVariantsPage } from '@/admin/pages/Products/AdminVariantsPage';
import { AdminImportPage } from '@/admin/pages/Import/AdminImportPage';
import { AdminCategoriesPage } from '@/admin/pages/Categories/AdminCategoriesPage';
import { AdminBrandsPage } from '@/admin/pages/Categories/AdminBrandsPage';
import { AdminOrdersPage } from '@/admin/pages/Orders/AdminOrdersPage';
import { AdminShipmentsPage } from '@/admin/pages/Shipments/AdminShipmentsPage';
import { AdminCustomersPage } from '@/admin/pages/Customers/AdminCustomersPage';
import { AdminPaymentsPage } from '@/admin/pages/Payments/AdminPaymentsPage';
import { AdminCurrencyPage } from '@/admin/pages/Currency/AdminCurrencyPage';
import { AdminPricingPage } from '@/admin/pages/Currency/AdminPricingPage';
import { AdminShippingPage } from '@/admin/pages/Shipping/AdminShippingPage';
import { AdminRequestsPage } from '@/admin/pages/Requests/AdminRequestsPage';
import { AdminReviewsPage } from '@/admin/pages/Merchandising/AdminReviewsPage';
import { AdminCouponsPage } from '@/admin/pages/Merchandising/AdminCouponsPage';
import { AdminBannersPage } from '@/admin/pages/Merchandising/AdminBannersPage';
import { AdminAnalyticsPage } from '@/admin/pages/Analytics/AdminAnalyticsPage';
import {
  AdminNotificationsPage,
  AdminSettingsPage,
} from '@/admin/pages/Settings/AdminSettingsPage';

export function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="products/add" element={<AdminProductFormPage />} />
        <Route path="products/edit/:id" element={<AdminProductFormPage />} />
        <Route path="variants" element={<AdminVariantsPage />} />
        <Route path="import" element={<AdminImportPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="brands" element={<AdminBrandsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="shipments" element={<AdminShipmentsPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="currency" element={<AdminCurrencyPage />} />
        <Route path="pricing" element={<AdminPricingPage />} />
        <Route path="shipping" element={<AdminShippingPage />} />
        <Route path="requests" element={<AdminRequestsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="banners" element={<AdminBannersPage />} />
        <Route path="analytics" element={<AdminAnalyticsPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>
    </Routes>
  );
}
