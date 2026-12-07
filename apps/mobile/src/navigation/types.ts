import { NavigatorScreenParams } from '@react-navigation/native';
import { AuthUser, Booking, UserRole, Vendor } from '../types';

export type AuthStackParamList = {
  RoleSelection: undefined;
  EmailAuth: { mode: 'login' | 'signup' };
  VerifyOtp: {
    email: string;
    role: UserRole;
    name?: string;
    businessName?: string;
    category?: string;
  };
  AuthSuccess: { user: AuthUser };
};

export type UserTabParamList = {
  HomeTab: undefined;
  BookingsTab: undefined;
  ProfileTab: undefined;
};

export type UserStackParamList = {
  UserTabs: NavigatorScreenParams<UserTabParamList>;
  VendorDetails: { vendorId: string };
  Booking: { vendor: Vendor };
  BookingSuccess: { booking: Booking; vendorName: string };
};

export type VendorTabParamList = {
  VendorProfileTab: undefined;
  VendorReviewsTab: undefined;
  VendorBookingsTab: undefined;
};
