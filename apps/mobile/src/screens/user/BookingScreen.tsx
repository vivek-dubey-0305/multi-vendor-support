import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react-native';
import { PrimaryButton } from '../../components/Buttons';
import { CustomInput } from '../../components/CustomInput';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { UserStackParamList } from '../../navigation/types';
import { getApiErrorMessage } from '../../services/api';
import { bookingsApi, vendorsApi } from '../../services/endpoints';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { TimeSlot } from '../../types';
import { formatTime12h } from '../../utils/formatHours';

type Props = NativeStackScreenProps<UserStackParamList, 'Booking'>;

function getUpcomingDates(days = 7) {
  const list: Array<{ iso: string; label: string }> = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    list.push({ iso, label });
  }
  return list;
}

export function BookingScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const { vendor } = route.params;
  const activeServices = useMemo(
    () => (vendor.services || []).filter((s) => s.isActive),
    [vendor.services],
  );
  const dates = useMemo(() => getUpcomingDates(7), []);

  const [selectedServiceId, setSelectedServiceId] = useState(
    activeServices[0]?._id || '',
  );
  const [selectedDate, setSelectedDate] = useState(dates[0].iso);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedService = activeServices.find((s) => s._id === selectedServiceId);

  useEffect(() => {
    let mounted = true;
    const loadSlots = async () => {
      setSlotsLoading(true);
      setSelectedTime('');
      try {
        const data = await vendorsApi.getSlots(vendor._id, selectedDate);
        if (mounted) {
          setSlots(data);
          const firstAvail = data.find((s) => s.available);
          if (firstAvail) setSelectedTime(firstAvail.time);
        }
      } catch (err) {
        if (mounted) setError(getApiErrorMessage(err));
      } finally {
        if (mounted) setSlotsLoading(false);
      }
    };
    loadSlots();
    return () => {
      mounted = false;
    };
  }, [vendor._id, selectedDate]);

  const handleConfirm = async () => {
    if (!selectedService || !selectedTime) return;
    if (customerAddress.trim().length < 5) {
      setError('Please enter your service address (min 5 characters)');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const booking = await bookingsApi.create({
        vendorId: vendor._id,
        serviceId: selectedService._id,
        bookingDate: selectedDate,
        startTime: selectedTime,
        customerAddress: customerAddress.trim(),
        notes: notes.trim() || undefined,
      });
      navigation.replace('BookingSuccess', {
        booking,
        vendorName: vendor.businessName,
      });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenWrapper keyboardAware edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Book Vendor</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.vendorName, { color: colors.text }]}>{vendor.businessName}</Text>
          <Text style={[styles.vendorCat, { color: colors.textSecondary }]}>
            {vendor.category} • ★ {vendor.averageRating.toFixed(1)}
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Select Service</Text>
        <View style={styles.wrapRow}>
          {activeServices.map((svc) => {
            const active = svc._id === selectedServiceId;
            return (
              <TouchableOpacity
                key={svc._id}
                onPress={() => setSelectedServiceId(svc._id)}
                style={[
                  styles.pill,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.white : colors.text, fontWeight: '600' }}>
                  {svc.name} (₹{svc.price})
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.labelRow}>
          <Calendar size={16} color={colors.primary} />
          <Text style={[styles.label, { color: colors.text, marginTop: 0 }]}>Select Date</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
          {dates.map((d) => {
            const active = d.iso === selectedDate;
            return (
              <TouchableOpacity
                key={d.iso}
                onPress={() => setSelectedDate(d.iso)}
                style={[
                  styles.dateChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.white : colors.text, fontWeight: '600', fontSize: 13 }}>
                  {d.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.labelRow}>
          <Clock size={16} color={colors.primary} />
          <Text style={[styles.label, { color: colors.text, marginTop: 0 }]}>Select Time</Text>
        </View>
        {slotsLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
        ) : slots.length === 0 ? (
          <Text style={[styles.closedText, { color: colors.textMuted }]}>
            Vendor is closed on this day. Please choose another date.
          </Text>
        ) : (
          <View style={styles.wrapRow}>
            {slots.map((slot) => {
              const active = slot.time === selectedTime;
              return (
                <TouchableOpacity
                  key={slot.time}
                  disabled={!slot.available}
                  onPress={() => setSelectedTime(slot.time)}
                  style={[
                    styles.slotChip,
                    {
                      backgroundColor: !slot.available
                        ? colors.surfaceMuted
                        : active
                          ? colors.primary
                          : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                      opacity: slot.available ? 1 : 0.45,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? colors.white : colors.text,
                      fontWeight: '600',
                      fontSize: 13,
                    }}
                  >
                    {formatTime12h(slot.time)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <CustomInput
          label="Service Address"
          placeholder="House/Flat no, street, landmark, city"
          value={customerAddress}
          onChangeText={setCustomerAddress}
          leftIcon={<MapPin size={18} color={colors.primary} />}
          containerStyle={{ marginTop: spacing.md, marginBottom: 4 }}
        />

        <Text style={[styles.label, { color: colors.text }]}>Booking Notes (Optional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Any special requests..."
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.notesInput,
            { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
          ]}
        />

        {error ? (
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        ) : null}

        <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>Booking Summary</Text>
          <Text style={[styles.summaryLine, { color: colors.textSecondary }]}>
            {selectedService?.name} • {selectedDate} • {selectedTime || 'Select slot'}
          </Text>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
            <Text style={[styles.totalPrice, { color: colors.primary }]}>
              ₹{selectedService?.price ?? 0}
            </Text>
          </View>
        </View>

        <PrimaryButton
          title="Confirm Booking"
          loading={submitting}
          disabled={!selectedService || !selectedTime}
          onPress={handleConfirm}
          style={{ marginTop: spacing.lg }}
        />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backBtn: { padding: 4 },
  headerTitle: { ...typography.h3 },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  card: { padding: spacing.md, borderRadius: radius.md, borderWidth: 1, marginBottom: spacing.lg },
  vendorName: { ...typography.h3 },
  vendorCat: { ...typography.caption, marginTop: 4 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md, marginBottom: 8 },
  label: { ...typography.bodyMedium, fontWeight: '700', marginTop: spacing.md, marginBottom: 8 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.sm },
  pill: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md, borderWidth: 1 },
  dateChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    marginRight: 8,
  },
  slotChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.sm, borderWidth: 1 },
  closedText: { ...typography.caption, marginVertical: 10 },
  notesInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  errorText: { ...typography.caption, marginTop: 8, fontWeight: '600' },
  summary: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 6,
  },
  summaryTitle: { ...typography.bodyMedium, fontWeight: '700' },
  summaryLine: { ...typography.caption },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  totalLabel: { ...typography.bodyMedium, fontWeight: '600' },
  totalPrice: { ...typography.h2 },
});
