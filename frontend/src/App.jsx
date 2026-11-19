import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar, Footer } from './components/Navigation';
import { BottomNav } from './components/BottomNav';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthPages } from './pages/AuthPages';
import { StaffDeliveryPortal } from './pages/StaffDeliveryPortal';
import { AdminFinancialDashboard } from './pages/AdminFinancialDashboard';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen flex flex-col bg-midnight text-white selection:bg-champagne selection:text-midnight">
            <Navbar />
            <CartDrawer />
          <BottomNav />
            
            <main className="flex-1">
              <ErrorBoundary>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/order-success" element={<OrderSuccessPage />} />
                  <Route path="/track" element={<OrderTrackingPage />} />
                  <Route path="/delivery-portal" element={<StaffDeliveryPortal />} />
                  <Route path="/admin-financials" element={<AdminFinancialDashboard />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/login" element={<AuthPages mode="login" />} />
                  <Route path="/register" element={<AuthPages mode="register" />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </ErrorBoundary>
            </main>

            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
