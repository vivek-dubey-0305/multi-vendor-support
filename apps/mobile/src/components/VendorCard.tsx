import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BadgeCheck, MapPin, Star, Store } from 'lucide-react-native';
import { radius, spacing, typography, useAppTheme } from '../theme';
import { Vendor } from '../types';

interface VendorCardProps {
  vendor: Vendor;
  onPress: () => void;
}

export function VendorCard({ vendor, onPress }: VendorCardProps) {
  const { colors } = useAppTheme();
  const imageUrl = vendor.coverImage?.secure_url || vendor.logo?.secure_url;
  const activePrices = (vendor.services || [])
    .filter((s) => s.isActive)
    .map((s) => s.price);
  const minPrice = activePrices.length > 0 ? Math.min(...activePrices) : null;
  const isVerified = vendor.verificationStatus === 'VERIFIED';

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={[styles.thumbWrap, { backgroundColor: colors.surfaceMuted }]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.thumb} resizeMode="cover" />
        ) : (
          <Store size={28} color={colors.primary} />
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {vendor.businessName}
          </Text>
          {isVerified ? (
            <View style={[styles.badge, { backgroundColor: colors.successLight }]}>
              <BadgeCheck size={12} color={colors.success} />
              <Text style={[styles.badgeText, { color: colors.success }]}>Verified</Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.category, { color: colors.primary }]} numberOfLines={1}>
          {vendor.category}
        </Text>

        {vendor.description ? (
          <Text style={[styles.desc, { color: colors.textSecondary }]} numberOfLines={1}>
            {vendor.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Star size={13} color={colors.warning} fill={colors.warning} />
            <Text style={[styles.metaText, { color: colors.text }]}>
              {vendor.averageRating.toFixed(1)}
            </Text>
            <Text style={[styles.metaSub, { color: colors.textMuted }]}>
              ({vendor.totalReviews})
            </Text>
          </View>

          {vendor.serviceArea ? (
            <View style={styles.metaItem}>
              <MapPin size={12} color={colors.textMuted} />
              <Text style={[styles.metaSub, { color: colors.textSecondary }]} numberOfLines={1}>
                {vendor.serviceArea}
              </Text>
            </View>
          ) : null}

          {minPrice !== null ? (
            <Text style={[styles.price, { color: colors.primary }]}>From ₹{minPrice}</Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    gap: 12,
    alignItems: 'center',
  },
  thumbWrap: {
    width: 78,
    height: 78,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: { width: '100%', height: '100%' },
  info: { flex: 1, gap: 3 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  name: { ...typography.h3, fontSize: 15, flex: 1 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  category: { ...typography.caption, fontWeight: '600' },
  desc: { ...typography.caption },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { ...typography.caption, fontWeight: '700' },
  metaSub: { ...typography.caption },
  price: { ...typography.caption, fontWeight: '700' },
});
