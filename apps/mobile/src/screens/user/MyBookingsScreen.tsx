import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FileText, MapPin } from 'lucide-react-native';
import { PrimaryButton, SecondaryButton } from '../../components/Buttons';
import {
  ConfirmationModal,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '../../components/FeedbackStates';
import { RatingStars } from '../../components/RatingStars';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { getApiErrorMessage } from '../../services/api';
import { bookingsApi, reviewsApi } from '../../services/endpoints';
import { useAppDispatch } from '../../store';
import { clearUserBookingDot, syncUserBookingStatuses } from '../../store/authSlice';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { Booking } from '../../types';
import { formatTime12h } from '../../utils/formatHours';

export function MyBookingsScreen() {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadBookings = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    try {
      const res = await bookingsApi.myBookings(1, 30);
      setBookings(res.items);
      dispatch(syncUserBookingStatuses(res.items));
      dispatch(clearUserBookingDot());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings]),
  );

  const handleCancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    try {
      await bookingsApi.cancel(cancelId);
      setCancelId(null);
      loadBookings(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
      setCancelId(null);
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewBookingId || !comment.trim()) {
      setReviewError('Please write a review comment');
      return;
    }
    setReviewError('');
    setSubmittingReview(true);
    try {
      await reviewsApi.create({
        bookingId: reviewBookingId,
        rating,
        comment: comment.trim(),
      });
      setReviewBookingId(null);
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(getApiErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>My Bookings</Text>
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
            const vendorName =
              typeof item.vendorId === 'object' ? item.vendorId.businessName : 'Vendor';
            const canCancel = ['PENDING', 'ACCEPTED'].includes(item.status);
            const canReview = item.status === 'COMPLETED';

            return (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.topRow}>
                  <Text style={[styles.vendorName, { color: colors.text }]}>
                    {vendorName}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: colors.primaryLight }]}>
                    <Text style={[styles.statusText, { color: colors.primary }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.service, { color: colors.textSecondary }]}>
                  {item.serviceName} • ₹{item.amount}
                </Text>
                <Text style={[styles.date, { color: colors.textMuted }]}>
                  {item.bookingDate} • {formatTime12h(item.startTime)} - {formatTime12h(item.endTime)}
                </Text>
                {item.customerAddress ? (
                  <View style={styles.metaRow}>
                    <MapPin size={13} color={colors.primary} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={2}>
                      {item.customerAddress}
                    </Text>
                  </View>
                ) : null}
                {item.notes ? (
                  <View style={styles.metaRow}>
                    <FileText size={13} color={colors.textMuted} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={2}>
                      {item.notes}
                    </Text>
                  </View>
                ) : null}

                {canCancel ? (
                  <TouchableOpacity
                    onPress={() => setCancelId(item._id)}
                    style={[styles.actionLink, { borderColor: colors.error }]}
                  >
                    <Text style={{ color: colors.error, fontWeight: '600', fontSize: 13 }}>
                      Cancel Booking
                    </Text>
                  </TouchableOpacity>
                ) : null}

                {canReview ? (
                  <TouchableOpacity
                    onPress={() => {
                      setReviewError('');
                      setReviewBookingId(item._id);
                    }}
                    style={[styles.actionLink, { borderColor: colors.primary }]}
                  >
                    <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 13 }}>
                      Leave a Review
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              title="No bookings yet"
              subtitle="Explore vendors on the Home tab to book a service."
            />
          }
        />
      )}

      <ConfirmationModal
        visible={Boolean(cancelId)}
        title="Cancel Booking?"
        message="Are you sure you want to cancel this booking?"
        confirmLabel="Yes, Cancel"
        loading={cancelling}
        onCancel={() => setCancelId(null)}
        onConfirm={handleCancel}
      />

      <Modal
        visible={Boolean(reviewBookingId)}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewBookingId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Rate Your Experience</Text>
            <View style={{ marginVertical: 12 }}>
              <RatingStars rating={rating} size={28} onSelect={setRating} />
            </View>
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Write your review..."
              placeholderTextColor={colors.textMuted}
              multiline
              style={[
                styles.reviewInput,
                { borderColor: colors.border, color: colors.text },
              ]}
            />
            {reviewError ? (
              <Text style={{ color: colors.error, fontSize: 12, marginTop: 6 }}>
                {reviewError}
              </Text>
            ) : null}
            <View style={styles.modalActions}>
              <SecondaryButton
                title="Close"
                onPress={() => setReviewBookingId(null)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Submit"
                loading={submittingReview}
                onPress={handleSubmitReview}
                style={{ flex: 1 }}
              />
            </View>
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
  vendorName: { ...typography.h3, flex: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full },
  statusText: { fontSize: 11, fontWeight: '700' },
  service: { ...typography.bodyMedium },
  date: { ...typography.caption },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 3 },
  metaText: { ...typography.caption, flex: 1 },
  actionLink: {
    marginTop: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { borderRadius: radius.lg, padding: 20 },
  modalTitle: { ...typography.h3 },
  reviewInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
});
