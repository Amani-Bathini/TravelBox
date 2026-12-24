import React, { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import TravelBoxBuilder from './pages/TravelBoxBuilder';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import MyOrders from './pages/MyOrders';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/Products';
import AdminCategories from './pages/admin/Categories';
import AdminKits from './pages/admin/Kits';
import AdminCustomers from './pages/admin/Customers';
import AdminOrders from './pages/admin/Orders';
import AdminSettings from './pages/admin/Settings';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function StorefrontLayout({ children }) {
  const { pathname } = useLocation();
  const isFullBleedTop =
    pathname === '/' ||
    pathname === '/shop' ||
    pathname.startsWith('/product/') ||
    pathname === '/build-travel-box' ||
    pathname === '/wishlist' ||
    pathname === '/cart' ||
    pathname === '/checkout' ||
    pathname.startsWith('/order-confirmation/') ||
    pathname === '/dashboard' ||
    pathname === '/my-orders' ||
    pathname === '/login' ||
    pathname === '/register';
  return (
    <div className="d-flex flex-column min-vh-100 w-100">
      <Navbar />
      <main key={pathname} className={`flex-grow-1 w-100 tb-page-enter ${isFullBleedTop ? '' : 'tb-page-offset'}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <StorefrontLayout>
      <div className="container py-5 text-center">
        <div className="tb-card p-5 mx-auto" style={{ maxWidth: 500 }}>
          <h1 className="h2 fw-bold mb-2">404 — Page Not Found</h1>
          <p className="text-secondary small mb-4">
            Looks like that destination isn’t on our map.
          </p>
          <Link to="/" className="btn btn-tb-primary">
            Return Home
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <ScrollToTop />
            <Routes>
              {/* Public Storefront Routes */}
              <Route
                path="/"
                element={
                  <StorefrontLayout>
                    <Home />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/shop"
                element={
                  <StorefrontLayout>
                    <Shop />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/product/:id"
                element={
                  <StorefrontLayout>
                    <ProductDetails />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/build-travel-box"
                element={
                  <StorefrontLayout>
                    <TravelBoxBuilder />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/cart"
                element={
                  <StorefrontLayout>
                    <Cart />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <StorefrontLayout>
                    <Wishlist />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/login"
                element={
                  <StorefrontLayout>
                    <Login />
                  </StorefrontLayout>
                }
              />
              <Route
                path="/register"
                element={
                  <StorefrontLayout>
                    <Register />
                  </StorefrontLayout>
                }
              />

              {/* Customer-Protected Routes */}
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute requireRole="customer">
                    <StorefrontLayout>
                      <Checkout />
                    </StorefrontLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order-confirmation/:orderId"
                element={
                  <ProtectedRoute requireRole="customer">
                    <StorefrontLayout>
                      <OrderConfirmation />
                    </StorefrontLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute requireRole="customer">
                    <StorefrontLayout>
                      <CustomerDashboard />
                    </StorefrontLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute requireRole="customer">
                    <StorefrontLayout>
                      <MyOrders />
                    </StorefrontLayout>
                  </ProtectedRoute>
                }
              />

              {/* Super Admin Protected Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminProducts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminCategories />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/kits"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminKits />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/customers"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminCustomers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute requireRole="admin">
                    <AdminSettings />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
