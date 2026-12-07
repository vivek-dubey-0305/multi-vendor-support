import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CalendarCheck,
  Home,
  MessageSquareText,
  Store,
  User as UserIcon,
} from 'lucide-react-native';
import { AuthSuccessScreen } from '../screens/auth/AuthSuccessScreen';
import { EmailAuthScreen } from '../screens/auth/EmailAuthScreen';
import { RoleSelectionScreen } from '../screens/auth/RoleSelectionScreen';
import { VerifyOtpScreen } from '../screens/auth/VerifyOtpScreen';
import { BookingScreen } from '../screens/user/BookingScreen';
import { BookingSuccessScreen } from '../screens/user/BookingSuccessScreen';
import { HomeScreen } from '../screens/user/HomeScreen';
import { MyBookingsScreen } from '../screens/user/MyBookingsScreen';
import { UserProfileScreen } from '../screens/user/UserProfileScreen';
import { VendorDetailsScreen } from '../screens/user/VendorDetailsScreen';
import { VendorBookingsScreen } from '../screens/vendor/VendorBookingsScreen';
import { VendorProfileScreen } from '../screens/vendor/VendorProfileScreen';
import { VendorReviewsScreen } from '../screens/vendor/VendorReviewsScreen';
import { setSessionExpiredHandler } from '../services/api';
import { bookingsApi, vendorDashboardApi } from '../services/endpoints';
import { useAppDispatch, useAppSelector } from '../store';
import {
  forceLogout,
  hydrateAuth,
  setVendorDots,
  syncUserBookingStatuses,
} from '../store/authSlice';
import { useAppTheme } from '../theme';
import {
  AuthStackParamList,
  UserStackParamList,
  UserTabParamList,
  VendorTabParamList,
} from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const UserStack = createNativeStackNavigator<UserStackParamList>();
const UserTab = createBottomTabNavigator<UserTabParamList>();
const VendorTab = createBottomTabNavigator<VendorTabParamList>();

function TabIconWithDot({
  icon,
  showDot,
  dotBorderColor,
}: {
  icon: React.ReactNode;
  showDot?: boolean;
  dotBorderColor: string;
}) {
  return (
    <View style={styles.iconWrap}>
      {icon}
      {showDot ? (
        <View style={[styles.dot, { borderColor: dotBorderColor }]} />
      ) : null}
    </View>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="RoleSelection" component={RoleSelectionScreen} />
      <AuthStack.Screen name="EmailAuth" component={EmailAuthScreen} />
      <AuthStack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <AuthStack.Screen name="AuthSuccess" component={AuthSuccessScreen} />
    </AuthStack.Navigator>
  );
}

function UserTabNavigator() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);
  const userBookingDot = useAppSelector((s) => s.auth.userBookingDot);

  return (
    <UserTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 56 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <UserTab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <UserTab.Screen
        name="BookingsTab"
        component={MyBookingsScreen}
        options={{
          tabBarLabel: 'Bookings',
          tabBarIcon: ({ color, size }) => (
            <TabIconWithDot
              icon={<CalendarCheck size={size} color={color} />}
              showDot={userBookingDot}
              dotBorderColor={colors.surface}
            />
          ),
        }}
      />
      <UserTab.Screen
        name="ProfileTab"
        component={UserProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <UserIcon size={size} color={color} />,
        }}
      />
    </UserTab.Navigator>
  );
}

function UserNavigator() {
  return (
    <UserStack.Navigator screenOptions={{ headerShown: false }}>
      <UserStack.Screen name="UserTabs" component={UserTabNavigator} />
      <UserStack.Screen name="VendorDetails" component={VendorDetailsScreen} />
      <UserStack.Screen name="Booking" component={BookingScreen} />
      <UserStack.Screen name="BookingSuccess" component={BookingSuccessScreen} />
    </UserStack.Navigator>
  );
}

function VendorNavigator() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);
  const { vendorBookingDot, vendorReviewDot } = useAppSelector((s) => s.auth);

  return (
    <VendorTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 56 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <VendorTab.Screen
        name="VendorProfileTab"
        component={VendorProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <Store size={size} color={color} />,
        }}
      />
      <VendorTab.Screen
        name="VendorReviewsTab"
        component={VendorReviewsScreen}
        options={{
          tabBarLabel: 'Reviews',
          tabBarIcon: ({ color, size }) => (
            <TabIconWithDot
              icon={<MessageSquareText size={size} color={color} />}
              showDot={vendorReviewDot}
              dotBorderColor={colors.surface}
            />
          ),
        }}
      />
      <VendorTab.Screen
        name="VendorBookingsTab"
        component={VendorBookingsScreen}
        options={{
          tabBarLabel: 'Bookings',
          tabBarIcon: ({ color, size }) => (
            <TabIconWithDot
              icon={<CalendarCheck size={size} color={color} />}
              showDot={vendorBookingDot}
              dotBorderColor={colors.surface}
            />
          ),
        }}
      />
    </VendorTab.Navigator>
  );
}

export function RootNavigator() {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const { isHydrated, isAuthenticated, user } = useAppSelector((s) => s.auth);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      dispatch(forceLogout());
    });
    dispatch(hydrateAuth());
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const pollUpdates = async () => {
      try {
        if (user.role === 'USER') {
          const res = await bookingsApi.myBookings(1, 20);
          dispatch(syncUserBookingStatuses(res.items));
        } else {
          const [bookingsRes, profileRes] = await Promise.all([
            vendorDashboardApi.getBookings(1, 20),
            vendorDashboardApi.getProfile(),
          ]);
          const hasPending = bookingsRes.items.some((b) => b.status === 'PENDING');
          dispatch(
            setVendorDots({
              hasPendingBookings: hasPending,
              totalReviews: profileRes.totalReviews,
            }),
          );
        }
      } catch {
        // Ignore transient polling failures
      }
    };

    pollUpdates();
    const id = setInterval(pollUpdates, 15000);
    return () => clearInterval(id);
  }, [dispatch, isAuthenticated, user]);

  if (!isHydrated) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated || !user ? (
        <AuthNavigator />
      ) : user.role === 'VENDOR' ? (
        <VendorNavigator />
      ) : (
        <UserNavigator />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconWrap: { position: 'relative' },
  dot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
  },
});
