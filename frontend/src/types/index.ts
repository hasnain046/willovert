export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
}

export interface LoginRequest { email: string; password: string; }
export interface LoginResponse { token: string; name: string; email: string; role: string; expiresAt: string; }

export interface Business {
  id: string; name: string; businessType: string; ownerName: string;
  phone: string; email: string; address: string; city: string;
  logoUrl?: string; openingTime: string; closingTime: string; createdAt: string;
}

export interface Offer {
  id: string; businessId: string; businessName: string; businessType: string;
  businessCity: string; businessLogoUrl?: string; title: string; description: string;
  category: string; originalPrice: number; offerPrice: number; discountPercentage: number;
  startDate: string; endDate: string; startTime: string; endTime: string;
  totalCapacity: number; maxBookingPerCustomer: number; termsAndConditions?: string;
  status: string; totalSlots: number; availableSlots: number; createdAt: string;
}

export interface OfferSlot {
  id: string; offerId: string; offerTitle: string; slotDate: string;
  startTime: string; endTime: string; capacity: number; bookedCount: number;
  availableCount: number; status: string; createdAt: string;
}

export interface Booking {
  id: string; bookingReference: string; offerId: string; offerTitle: string;
  businessName: string; slotId: string; slotDate: string; slotStartTime: string;
  slotEndTime: string; customerName: string; customerPhone: string;
  customerEmail?: string; peopleCount: number; specialNote?: string;
  status: string; paymentStatus: string; cancellationToken: string; createdAt: string;
}

export interface DashboardSummary {
  totalOffers: number; activeOffers: number; totalBookings: number; todaysBookings: number;
  totalCapacity: number; bookedSeats: number; availableSeats: number; conversionRate: number;
  bookingTrends: { date: string; count: number }[];
  offerPerformance: { offerTitle: string; bookings: number; capacity: number }[];
  slotUtilization: { slotLabel: string; booked: number; available: number }[];
  recentBookings: Booking[];
}

export interface CreateOfferForm {
  businessId: string; title: string; description: string; category: string;
  originalPrice: number; offerPrice: number; startDate: string; endDate: string;
  startTime: string; endTime: string; totalCapacity: number; maxBookingPerCustomer: number;
  termsAndConditions?: string; status: string;
}

export interface CreateSlotForm {
  offerId: string; slotDate: string; startTime: string; endTime: string;
  capacity: number; status: string;
}

export interface BookingForm {
  offerId: string; slotId: string; customerName: string; customerPhone: string;
  customerEmail?: string; peopleCount: number; specialNote?: string; couponCode?: string;
}

export interface WaitlistForm {
  slotId: string; customerName: string; phone: string; email?: string; peopleCount: number;
}

export type OfferStatus = 'Draft' | 'Active' | 'Paused' | 'Expired' | 'Cancelled';
export type SlotStatus = 'Available' | 'Full' | 'Closed' | 'Expired' | 'Cancelled';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed' | 'NoShow';
export type BusinessType = 'Restaurant' | 'Gym' | 'Salon' | 'Clinic' | 'Coaching' | 'Turf' | 'Other';
