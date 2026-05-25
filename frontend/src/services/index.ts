import api from './api';
import type { ApiResponse, LoginRequest, LoginResponse, Business, Offer, OfferSlot, Booking, DashboardSummary } from '../types';

export const authService = {
  login: (data: LoginRequest) => api.post<ApiResponse<LoginResponse>>('/auth/login', data),
};

export const businessService = {
  getAll: () => api.get<ApiResponse<Business[]>>('/business'),
  create: (data: Partial<Business>) => api.post<ApiResponse<Business>>('/business', data),
  update: (id: string, data: Partial<Business>) => api.put<ApiResponse<Business>>(`/business/${id}`, data),
};

export const offerService = {
  getAll: (params?: Record<string, string | number | boolean>) =>
    api.get<ApiResponse<Offer[]>>('/offers', { params }),
  getById: (id: string) => api.get<ApiResponse<Offer>>(`/offers/${id}`),
  create: (data: Partial<Offer>) => api.post<ApiResponse<Offer>>('/offers', data),
  update: (id: string, data: Partial<Offer>) => api.put<ApiResponse<Offer>>(`/offers/${id}`, data),
  delete: (id: string) => api.delete<ApiResponse<boolean>>(`/offers/${id}`),
};

export const slotService = {
  getAll: () => api.get<ApiResponse<OfferSlot[]>>('/slots'),
  getByOffer: (offerId: string) => api.get<ApiResponse<OfferSlot[]>>(`/offers/${offerId}/slots`),
  create: (data: Partial<OfferSlot>) => api.post<ApiResponse<OfferSlot>>('/slots', data),
  update: (id: string, data: Partial<OfferSlot>) => api.put<ApiResponse<OfferSlot>>(`/slots/${id}`, data),
  delete: (id: string) => api.delete<ApiResponse<boolean>>(`/slots/${id}`),
};

export const bookingService = {
  getAll: () => api.get<ApiResponse<Booking[]>>('/bookings'),
  getById: (id: string) => api.get<ApiResponse<Booking>>(`/bookings/${id}`),
  create: (data: Record<string, unknown>) => api.post<ApiResponse<Booking>>('/bookings', data),
  updateStatus: (id: string, data: { status: string; paymentStatus?: string }) =>
    api.put<ApiResponse<Booking>>(`/bookings/${id}/status`, data),
  cancelByToken: (token: string) => api.get<ApiResponse<boolean>>(`/bookings/cancel/${token}`),
};

export const dashboardService = {
  getSummary: () => api.get<ApiResponse<DashboardSummary>>('/dashboard/summary'),
  exportCsv: () => api.get('/export/bookings/csv', { responseType: 'blob' }),
};

export const couponService = {
  validate: (code: string, originalAmount: number) =>
    api.post<ApiResponse<{ isValid: boolean; message: string; discountAmount: number; finalAmount: number }>>(
      '/coupons/validate', { code, originalAmount }
    ),
};

export const waitlistService = {
  add: (data: Record<string, unknown>) => api.post<ApiResponse<boolean>>('/waitlist', data),
};

export const notificationService = {
  mock: (type: string, recipient: string, message: string) =>
    api.post<ApiResponse<boolean>>('/notifications/mock', { type, recipient, message }),
};
