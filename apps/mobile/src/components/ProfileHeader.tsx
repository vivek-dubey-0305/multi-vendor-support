import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BadgeCheck, Camera, Store } from 'lucide-react-native';
import { radius, spacing, typography, useAppTheme } from '../theme';

interface ProfileHeaderProps {
  businessName: string;
  ownerName?: string;
  category: string;
  logoUrl?: string;
  coverUrl?: string;
  verified?: boolean;
  onEditLogo?: () => void;
  onEditCover?: () => void;
}

export function ProfileHeader({
  businessName,
  ownerName,
  category,
  logoUrl,
  coverUrl,
  verified = true,
  onEditLogo,
  onEditCover,
}: ProfileHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.cover, { backgroundColor: colors.primaryDark }]}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={styles.coverImg} resizeMode="cover" />
        ) : null}
        {onEditCover ? (
          <TouchableOpacity
            onPress={onEditCover}
            style={[styles.coverBtn, { backgroundColor: 'rgba(15,23,42,0.75)' }]}
          >
            <Camera size={14} color="#FFFFFF" />
            <Text style={styles.coverBtnText}>Cover</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.logoSection}>
        <View style={[styles.logoWrap, { backgroundColor: colors.surface, borderColor: colors.surface }]}>
          {logoUrl ? (
            <Image source={{ uri: logoUrl }} style={styles.logoImg} />
          ) : (
            <Store size={32} color={colors.primary} />
          )}
          {onEditLogo ? (
            <TouchableOpacity
              onPress={onEditLogo}
              style={[styles.logoEdit, { backgroundColor: colors.primary }]}
            >
              <Camera size={12} color="#FFFFFF" />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text
              style={[styles.businessName, { color: colors.text }]}
              numberOfLines={2}
            >
              {businessName}
            </Text>
            {verified ? (
              <BadgeCheck size={18} color={colors.primary} style={styles.verifiedIcon} />
            ) : null}
          </View>
          {ownerName ? (
            <Text style={[styles.ownerName, { color: colors.textSecondary }]}>
              {ownerName} • {category}
            </Text>
          ) : (
            <Text style={[styles.ownerName, { color: colors.textSecondary }]}>{category}</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  cover: { height: 140, width: '100%', borderRadius: radius.lg, overflow: 'hidden' },
  coverImg: { width: '100%', height: '100%' },
  coverBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  coverBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  logoSection: { alignItems: 'center', marginTop: -40 },
  logoWrap: {
    width: 82,
    height: 82,
    borderRadius: radius.full,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  logoImg: { width: 76, height: 76, borderRadius: radius.full },
  logoEdit: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: { alignItems: 'center', marginTop: 8, width: '100%', paddingHorizontal: 8 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  businessName: { ...typography.h2, textAlign: 'center', flexShrink: 1 },
  verifiedIcon: { flexShrink: 0 },
  ownerName: { ...typography.caption, marginTop: 2 },
});
