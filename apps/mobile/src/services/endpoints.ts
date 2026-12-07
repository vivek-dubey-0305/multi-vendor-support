import {
  AuthUser,
  Booking,
  BusinessHour,
  CloudinaryAsset,
  ReviewsResponse,
  TimeSlot,
  UserRole,
  Vendor,
  VendorServiceItem,
} from '../types';
import { api } from './api';

export const authApi = {
  requestOtp: (email: string, role: UserRole) =>
    api.post('/auth/request-otp', { email, role }).then((r) => r.data.data),

  verifyOtp: (payload: {
    email: string;
    otp: string;
    role: UserRole;
    name?: string;
    businessName?: string;
    category?: string;
  }) =>
    api.post('/auth/verify-otp', payload).then(
      (r) =>
        r.data.data as {
          user: AuthUser;
          accessToken: string;
          refreshToken: string;
          isNewUser: boolean;
        },
    ),

  me: () => api.get('/auth/me').then((r) => r.data.data as AuthUser),

  updateMe: (payload: { name?: string; profileImage?: CloudinaryAsset }) =>
    api.patch('/auth/me', payload).then((r) => r.data.data as AuthUser),

  logout: (refreshToken?: string) =>
    api.post('/auth/logout', { refreshToken }),
};

export const vendorsApi = {
  list: (params: {
    search?: string;
    category?: string;
    location?: string;
    sort?: 'rating' | 'recent' | 'featured';
    page?: number;
    limit?: number;
  }) =>
    api.get('/vendors', { params }).then(
      (r) =>
        r.data.data as {
          items: Vendor[];
          pagination: { page: number; limit: number; total: number; totalPages: number };
        },
    ),

  getById: (id: string) =>
    api.get(`/vendors/${id}`).then((r) => r.data.data as Vendor),

  getSlots: (id: string, date: string) =>
    api
      .get(`/vendors/${id}/slots`, { params: { date } })
      .then((r) => r.data.data as TimeSlot[]),

  getReviews: (id: string, page = 1, limit = 20) =>
    api
      .get(`/vendors/${id}/reviews`, { params: { page, limit } })
      .then((r) => r.data.data as ReviewsResponse),
};

export const bookingsApi = {
  create: (payload: {
    vendorId: string;
    serviceId: string;
    bookingDate: string;
    startTime: string;
    customerAddress: string;
    notes?: string;
  }) => api.post('/bookings', payload).then((r) => r.data.data as Booking),

  myBookings: (page = 1, limit = 20) =>
    api.get('/bookings/my', { params: { page, limit } }).then(
      (r) =>
        r.data.data as {
          items: Booking[];
          pagination: { page: number; limit: number; total: number; totalPages: number };
        },
    ),

  cancel: (id: string) =>
    api.patch(`/bookings/${id}/cancel`).then((r) => r.data.data as Booking),
};

export const reviewsApi = {
  create: (payload: { bookingId: string; rating: number; comment: string }) =>
    api.post('/reviews', payload).then((r) => r.data.data),
};

export const vendorDashboardApi = {
  getProfile: () =>
    api.get('/vendor/profile').then((r) => r.data.data as Vendor),

  updateProfile: (payload: Partial<Vendor>) =>
    api.patch('/vendor/profile', payload).then((r) => r.data.data as Vendor),

  addService: (payload: {
    name: string;
    description?: string;
    price: number;
    durationMinutes: number;
  }) =>
    api.post('/vendor/services', payload).then((r) => r.data.data as VendorServiceItem),

  deleteService: (serviceId: string) =>
    api.delete(`/vendor/services/${serviceId}`),

  updateBusinessHours: (businessHours: BusinessHour[]) =>
    api
      .patch('/vendor/business-hours', { businessHours })
      .then((r) => r.data.data as BusinessHour[]),

  getReviews: (page = 1, limit = 30) =>
    api
      .get('/vendor/reviews', { params: { page, limit } })
      .then((r) => r.data.data as ReviewsResponse),

  getBookings: (page = 1, limit = 20) =>
    api.get('/vendor/bookings', { params: { page, limit } }).then(
      (r) =>
        r.data.data as {
          items: Booking[];
          pagination: { page: number; limit: number; total: number; totalPages: number };
        },
    ),

  updateBookingStatus: (id: string, status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED') =>
    api
      .patch(`/vendor/bookings/${id}/status`, { status })
      .then((r) => r.data.data as Booking),
};
