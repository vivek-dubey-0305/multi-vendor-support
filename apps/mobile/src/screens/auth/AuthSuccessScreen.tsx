import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2 } from 'lucide-react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { AuthStackParamList } from '../../navigation/types';
import { useAppDispatch } from '../../store';
import { setAuthUser } from '../../store/authSlice';
import { spacing, typography, useAppTheme } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'AuthSuccess'>;

export function AuthSuccessScreen({ route }: Props) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const { user } = route.params;

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(setAuthUser(user));
    }, 900);
    return () => clearTimeout(timer);
  }, [dispatch, user]);

  return (
    <ScreenWrapper edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.center}>
        <View style={[styles.badge, { backgroundColor: colors.successLight }]}>
          <CheckCircle2 size={54} color={colors.success} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Welcome to VendorHub!</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Signed in as {user.role === 'VENDOR' ? 'Vendor' : 'Customer'} ({user.email})
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: { ...typography.h1, textAlign: 'center' },
  sub: { ...typography.body, textAlign: 'center', marginTop: 8 },
});
