import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";
import PublicLayout from "../layouts/PublicLayout";
import MerchantLayout from "../layouts/MerchantLayout";
import StorefrontLayout from "../layouts/StorefrontLayout";
import HomePage from "../pages/public/HomePage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

import MerchantDashboard from "../pages/merchant/MerchantDashboard";
import StoreSetupPage from "../pages/merchant/StoreSetupPage";
import StoreSettingsPage from "../pages/merchant/StoreSettingsPage";
import ProductsPage from "../pages/merchant/ProductsPage";
import CategoriesPage from "../pages/merchant/CategoriesPage";
import OrdersPage from "../pages/merchant/OrdersPage";
import CustomersPage from "../pages/merchant/CustomersPage";
import DeliveryPage from "../pages/merchant/DeliveryPage";
import PaymentsPage from "../pages/merchant/PaymentsPage";
import AnalyticsPage from "../pages/merchant/AnalyticsPage";
import InventoryPage from "../pages/merchant/InventoryPage";

import StorefrontHomePage from "../pages/storefront/StorefrontHomePage";
import StorefrontProductPage from "../pages/storefront/StorefrontProductPage";
import StorefrontCartPage from "../pages/storefront/StorefrontCartPage";
import StorefrontCheckoutPage from "../pages/storefront/StorefrontCheckoutPage";
import StorefrontPaymentReturnPage from "../pages/storefront/StorefrontPaymentReturnPage";
import CustomerRegisterPage from "../pages/account/CustomerRegisterPage";
import CustomerLoginPage from "../pages/account/CustomerLoginPage";
import CustomerAccountPage from "../pages/account/CustomerAccountPage";
import CustomerOrderDetailPage from "../pages/account/CustomerOrderDetailPage";

const AdminPage = () => (
  <div className="min-h-screen bg-[#F8F4FA] p-8">
    <h1 className="text-3xl font-bold text-[#2D1A38]">
      Platform Administration
    </h1>
  </div>
);

const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4FA]">
    <h1 className="text-5xl font-bold text-[#76528B]">
      404
    </h1>

    <p className="mt-3 text-[#88798E]">
      Page not found.
    </p>

    <Link
      to="/"
      className="mt-5 font-semibold text-[#76528B]"
    >
      Return home
    </Link>
  </div>
);

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
        </Route>

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute requiredRole="user" />}>
          <Route path="/dashboard" element={<MerchantLayout />}>
            <Route index element={<MerchantDashboard />} />

            <Route path="inventory" element={<InventoryPage />} />
            <Route path="store-setup" element={<StoreSetupPage />} />
            <Route path="store" element={<StoreSettingsPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="delivery" element={<DeliveryPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />

            <Route
              path="settings"
              element={<Navigate to="/dashboard/store" replace />}
            />
          </Route>
        </Route>

 
  <Route element={<GuestRoute />}>
  <Route path="/account/register" element={<CustomerRegisterPage />} />
  <Route path="/account/login" element={<CustomerLoginPage />} />
  </Route>

  <Route element={<ProtectedRoute requiredRole="user" />}>
  <Route path="/account" element={<CustomerAccountPage />} />
  <Route
    path="/account/orders/:orderId"
    element={<CustomerOrderDetailPage />}
  />
  </Route>


        <Route element={<ProtectedRoute requiredRole="platformAdmin" />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="/store/:slug" element={<StorefrontLayout />}>
          <Route index element={<StorefrontHomePage />} />

          <Route
            path="category/:categorySlug"
            element={<StorefrontHomePage />}
          />

          <Route
            path="products/:productSlug"
            element={<StorefrontProductPage />}
          />

          <Route
            path="cart"
            element={<StorefrontCartPage />}
          />

          <Route
            path="checkout"
            element={<StorefrontCheckoutPage />}
          />

          <Route
            path="payment/return"
            element={<StorefrontPaymentReturnPage />}
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}