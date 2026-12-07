import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { typography, useAppTheme } from '../theme';

interface RatingStarsProps {
  rating: number;
  size?: number;
  showValue?: boolean;
  onSelect?: (value: number) => void;
}

export function RatingStars({
  rating,
  size = 14,
  showValue = false,
  onSelect,
}: RatingStarsProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        const icon = (
          <Star
            key={star}
            size={size}
            color={colors.warning}
            fill={filled ? colors.warning : 'transparent'}
          />
        );
        if (onSelect) {
          return (
            <TouchableOpacity key={star} onPress={() => onSelect(star)} activeOpacity={0.7}>
              {icon}
            </TouchableOpacity>
          );
        }
        return icon;
      })}
      {showValue ? (
        <Text style={[styles.value, { color: colors.text }]}>{rating.toFixed(1)}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  value: { ...typography.caption, fontWeight: '700', marginLeft: 4 },
});
