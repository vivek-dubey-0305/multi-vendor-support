import React, { useCallback, useState } from 'react';
import { FlatList, Modal, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FileText, MapPin, X } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/FeedbackStates';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { getApiErrorMessage } from '../../services/api';
import { vendorDashboardApi } from '../../services/endpoints';
import { useAppDispatch } from '../../store';
import { clearVendorBookingDot } from '../../store/authSlice';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { Booking } from '../../types';
import { formatTime12h } from '../../utils/formatHours';

export function VendorBookingsScreen() {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const loadBookings = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    try {
      const res = await vendorDashboardApi.getBookings(1, 30);
      setBookings(res.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      dispatch(clearVendorBookingDot());
      loadBookings();
    }, [dispatch, loadBookings]),
  );

  const handleStatus = async (
    id: string,
    status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED',
  ) => {
    try {
      await vendorDashboardApi.updateBookingStatus(id, status);
      loadBookings(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Booking Requests</Text>
      </View>

      {loading ? (
        <View style={styles.pad}>
          <LoadingSkeleton count={3} />
        </View>
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadBookings()} />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.pad}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadBookings(true);
              }}
            />
          }
          renderItem={({ item }) => {
            const customerName =
              typeof item.customerId === 'object'
                ? item.customerId.name || item.customerId.email || 'Customer'
                : 'Customer';

            return (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.topRow}>
                  <Text style={[styles.name, { color: colors.text }]}>{customerName}</Text>
                  <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
                    <Text style={[styles.badgeText, { color: colors.primary }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {item.serviceName} • ₹{item.amount}
                </Text>
                <Text style={[styles.date, { color: colors.textMuted }]}>
                  {item.bookingDate} • {formatTime12h(item.startTime)} - {formatTime12h(item.endTime)}
                </Text>

                {item.customerAddress ? (
                  <View style={styles.detailRow}>
                    <MapPin size={13} color={colors.primary} />
                    <Text style={[styles.detailText, { color: colors.textSecondary }]} numberOfLines={2}>
                      {item.customerAddress}
                    </Text>
                  </View>
                ) : null}

                {item.notes ? (
                  <View style={styles.detailRow}>
                    <FileText size={13} color={colors.textMuted} />
                    <Text style={[styles.detailText, { color: colors.textMuted }]} numberOfLines={2}>
                      {item.notes}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.actions}>
                  <TouchableOpacity
                    onPress={() => setSelectedBooking(item)}
                    style={[styles.btnOutline, { borderColor: colors.border }]}
                  >
                    <Text style={[styles.btnOutlineText, { color: colors.text }]}>Details</Text>
                  </TouchableOpacity>
                  {item.status === 'PENDING' ? (
                    <>
                      <TouchableOpacity
                        onPress={() => handleStatus(item._id, 'ACCEPTED')}
                        style={[styles.btn, { backgroundColor: colors.primary }]}
                      >
                        <Text style={styles.btnText}>Accept</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleStatus(item._id, 'REJECTED')}
                        style={[styles.btn, { backgroundColor: colors.error }]}
                      >
                        <Text style={styles.btnText}>Reject</Text>
                      </TouchableOpacity>
                    </>
                  ) : null}

                  {item.status === 'ACCEPTED' ? (
                    <TouchableOpacity
                      onPress={() => handleStatus(item._id, 'COMPLETED')}
                      style={[styles.btn, { backgroundColor: colors.success }]}
                    >
                      <Text style={styles.btnText}>Mark Completed</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              title="No bookings yet"
              subtitle="Customer bookings for your business will appear here."
            />
          }
        />
      )}

      <Modal
        visible={Boolean(selectedBooking)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedBooking(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHead}>
              <Text style={[styles.title, { color: colors.text }]}>Booking Details</Text>
              <TouchableOpacity onPress={() => setSelectedBooking(null)}>
                <X size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
            {selectedBooking ? (
              <View style={styles.modalBody}>
                <Text style={[styles.meta, { color: colors.text }]}>
                  Customer:{' '}
                  {typeof selectedBooking.customerId === 'object'
                    ? selectedBooking.customerId.name || selectedBooking.customerId.email
                    : 'Customer'}
                </Text>
                {typeof selectedBooking.customerId === 'object' &&
                selectedBooking.customerId.email ? (
                  <Text style={[styles.date, { color: colors.textSecondary }]}>
                    Email: {selectedBooking.customerId.email}
                  </Text>
                ) : null}
                <Text style={[styles.meta, { color: colors.text }]}>
                  Service: {selectedBooking.serviceName} (₹{selectedBooking.amount})
                </Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  Slot: {selectedBooking.bookingDate} • {formatTime12h(selectedBooking.startTime)} –{' '}
                  {formatTime12h(selectedBooking.endTime)}
                </Text>
                <Text style={[styles.meta, { color: colors.text, marginTop: 6 }]}>
                  Service Address:
                </Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {selectedBooking.customerAddress || 'Not provided'}
                </Text>
                <Text style={[styles.meta, { color: colors.text, marginTop: 6 }]}>
                  Customer Notes:
                </Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {selectedBooking.notes || 'No notes provided'}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  title: { ...typography.h2 },
  pad: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    gap: 4,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { ...typography.h3, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontSize: 11, fontWeight: '700' },
  meta: { ...typography.bodyMedium },
  date: { ...typography.caption },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 4 },
  detailText: { ...typography.caption, flex: 1 },
  btn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.sm },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  btnOutline: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  btnOutlineText: { fontWeight: '600', fontSize: 13 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: radius.lg, padding: 20 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalBody: { gap: 6 },
});
