import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2 } from 'lucide-react-native';
import { PrimaryButton, SecondaryButton } from '../../components/Buttons';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { UserStackParamList } from '../../navigation/types';
import { radius, spacing, typography, useAppTheme } from '../../theme';

type Props = NativeStackScreenProps<UserStackParamList, 'BookingSuccess'>;

export function BookingSuccessScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const { booking, vendorName } = route.params;

  return (
    <ScreenWrapper edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.iconWrap, { backgroundColor: colors.successLight }]}>
          <CheckCircle2 size={54} color={colors.success} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>Booking Confirmed!</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Your request has been sent to {vendorName}.
        </Text>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Row label="Booking ID" value={booking._id.slice(-8).toUpperCase()} />
          <Row label="Vendor" value={vendorName} />
          <Row label="Service" value={booking.serviceName} />
          <Row label="Date" value={booking.bookingDate} />
          <Row label="Time" value={`${booking.startTime} - ${booking.endTime}`} />
          {booking.customerAddress ? (
            <Row label="Address" value={booking.customerAddress} />
          ) : null}
          <Row label="Status" value={booking.status} highlight />
          <Row label="Total Price" value={`₹${booking.amount}`} />
        </View>

        <PrimaryButton
          title="View My Bookings"
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'UserTabs', params: { screen: 'BookingsTab' } }],
            })
          }
          style={styles.btn}
        />

        <SecondaryButton
          title="Back to Home"
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'UserTabs', params: { screen: 'HomeTab' } }],
            })
          }
          style={styles.btn}
        />
      </ScrollView>
    </ScreenWrapper>
  );
}

function Row({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text
        numberOfLines={2}
        ellipsizeMode="tail"
        style={[
          styles.rowValue,
          { color: highlight ? colors.primary : colors.text },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    padding: spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: { ...typography.h1, textAlign: 'center' },
  sub: { ...typography.body, textAlign: 'center', marginTop: 6, marginBottom: spacing.xl },
  card: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: 12,
    marginBottom: spacing.xl,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 },
  rowLabel: { ...typography.body, minWidth: 84 },
  rowValue: { ...typography.bodyMedium, fontWeight: '700', flex: 1, textAlign: 'right' },
  btn: { width: '100%', marginBottom: spacing.md },
});
