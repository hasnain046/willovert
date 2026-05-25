import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { LoginPage } from './pages/admin/LoginPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ManageOffersPage } from './pages/admin/ManageOffersPage';
import { SlotManagementPage } from './pages/admin/SlotManagementPage';
import { ManageBookingsPage } from './pages/admin/ManageBookingsPage';
import { BusinessProfilePage } from './pages/admin/BusinessProfilePage';
import { PublicOffersPage } from './pages/public/PublicOffersPage';
import { OfferDetailPage } from './pages/public/OfferDetailPage';
import { BookingFormPage } from './pages/public/BookingFormPage';
import { BookingConfirmationPage } from './pages/public/BookingConfirmationPage';
import { WaitlistPage, CancellationPage, NotFoundPage } from './pages/public/MiscPages';
import { useThemeStore } from './store';

export default function App() {
  const { isDark } = useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' },
        success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
      }} />
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PublicOffersPage />} />
          <Route path="/offers/:id" element={<OfferDetailPage />} />
          <Route path="/book/:offerId" element={<BookingFormPage />} />
          <Route path="/booking-confirmation/:id" element={<BookingConfirmationPage />} />
          <Route path="/waitlist/:slotId" element={<WaitlistPage />} />
          <Route path="/cancel/:token" element={<CancellationPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="business" element={<BusinessProfilePage />} />
          <Route path="offers" element={<ManageOffersPage />} />
          <Route path="slots" element={<SlotManagementPage />} />
          <Route path="bookings" element={<ManageBookingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
