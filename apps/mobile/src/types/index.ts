export type UserRole = 'USER' | 'VENDOR';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface CloudinaryAsset {
  secure_url: string;
  public_id: string;
  resource_type: string;
}

export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: CloudinaryAsset;
  isEmailVerified?: boolean;
}

export interface BusinessHour {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface VendorServiceItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
}

export interface Vendor {
  _id: string;
  ownerId: string | { _id: string; name?: string; profileImage?: CloudinaryAsset };
  businessName: string;
  slug: string;
  category: string;
  description: string;
  logo?: CloudinaryAsset;
  coverImage?: CloudinaryAsset;
  email: string;
  phone: string;
  address: string;
  serviceArea: string;
  businessHours: BusinessHour[];
  services: VendorServiceItem[];
  averageRating: number;
  totalReviews: number;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  isPublished: boolean;
  isFeatured?: boolean;
  owner?: {
    _id: string;
    name: string;
    email: string;
    profileImage?: CloudinaryAsset;
  };
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Booking {
  _id: string;
  customerId: string | { _id: string; name?: string; email?: string; profileImage?: CloudinaryAsset };
  vendorId:
    | string
    | {
        _id: string;
        businessName: string;
        category: string;
        logo?: CloudinaryAsset;
        serviceArea?: string;
        address?: string;
      };
  serviceId: string;
  serviceName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  customerAddress?: string;
  notes?: string;
  amount: number;
  status: BookingStatus;
  createdAt: string;
}

export interface ReviewItem {
  _id: string;
  customerId: { _id: string; name?: string; profileImage?: CloudinaryAsset };
  vendorId: string;
  bookingId?: { _id: string; serviceName?: string; bookingDate?: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewsResponse {
  items: ReviewItem[];
  breakdown: Record<string, number>;
  averageRating?: number;
  totalReviews?: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
