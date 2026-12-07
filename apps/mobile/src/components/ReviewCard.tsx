import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { User as UserIcon } from 'lucide-react-native';
import { radius, spacing, typography, useAppTheme } from '../theme';
import { ReviewItem } from '../types';
import { RatingStars } from './RatingStars';

interface ReviewCardProps {
  review: ReviewItem;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const { colors } = useAppTheme();
  const customerName = review.customerId?.name || 'Customer';
  const avatar = review.customerId?.profileImage?.secure_url;
  const dateText = new Date(review.createdAt).toLocaleDateString();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatarImg} />
          ) : (
            <UserIcon size={18} color={colors.primary} />
          )}
        </View>
        <View style={styles.meta}>
          <Text style={[styles.name, { color: colors.text }]}>{customerName}</Text>
          <View style={styles.ratingRow}>
            <RatingStars rating={review.rating} size={13} showValue />
            <Text style={[styles.date, { color: colors.textMuted }]}>• {dateText}</Text>
          </View>
        </View>
      </View>

      {review.bookingId?.serviceName ? (
        <Text style={[styles.serviceTag, { color: colors.primary }]}>
          Service: {review.bookingId.serviceName}
        </Text>
      ) : null}

      <Text style={[styles.comment, { color: colors.textSecondary }]}>
        {review.comment}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: { width: '100%', height: '100%' },
  meta: { flex: 1 },
  name: { ...typography.bodyMedium, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  date: { ...typography.caption },
  serviceTag: { ...typography.caption, fontWeight: '600', marginTop: 6 },
  comment: { ...typography.body, marginTop: 6, lineHeight: 20 },
});
