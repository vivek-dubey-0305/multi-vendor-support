import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, Inbox } from 'lucide-react-native';
import { radius, spacing, typography, useAppTheme } from '../theme';
import { PrimaryButton, SecondaryButton } from './Buttons';

export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  const { colors } = useAppTheme();
  return (
    <View>
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          style={[
            styles.skeletonCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.skeletonBox, { backgroundColor: colors.surfaceMuted }]} />
          <View style={styles.skeletonLines}>
            <View style={[styles.lineLg, { backgroundColor: colors.surfaceMuted }]} />
            <View style={[styles.lineMd, { backgroundColor: colors.surfaceMuted }]} />
            <View style={[styles.lineSm, { backgroundColor: colors.surfaceMuted }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.centerBox}>
      <Inbox size={42} color={colors.textMuted} />
      <Text style={[styles.stateTitle, { color: colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.stateSub, { color: colors.textSecondary }]}>{subtitle}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={styles.actionBtn} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.centerBox}>
      <AlertCircle size={40} color={colors.error} />
      <Text style={[styles.stateTitle, { color: colors.text }]}>Something went wrong</Text>
      <Text style={[styles.stateSub, { color: colors.textSecondary }]}>{message}</Text>
      {onRetry ? (
        <PrimaryButton title="Try Again" onPress={onRetry} style={styles.actionBtn} />
      ) : null}
    </View>
  );
}

export function ConfirmationModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
  loading = false,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.modalMsg, { color: colors.textSecondary }]}>{message}</Text>
          <View style={styles.modalActions}>
            <SecondaryButton title="Cancel" onPress={onCancel} style={styles.modalBtn} />
            <PrimaryButton
              title={confirmLabel}
              onPress={onConfirm}
              loading={loading}
              style={styles.modalBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  skeletonCard: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    gap: 12,
  },
  skeletonBox: { width: 76, height: 76, borderRadius: radius.md },
  skeletonLines: { flex: 1, justifyContent: 'center', gap: 8 },
  lineLg: { height: 14, width: '70%', borderRadius: 6 },
  lineMd: { height: 12, width: '50%', borderRadius: 6 },
  lineSm: { height: 10, width: '85%', borderRadius: 6 },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 42,
    paddingHorizontal: 24,
  },
  stateTitle: { ...typography.h3, marginTop: 12, textAlign: 'center' },
  stateSub: { ...typography.body, marginTop: 6, textAlign: 'center' },
  actionBtn: { marginTop: 16, minWidth: 150 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { borderRadius: radius.lg, padding: 20 },
  modalTitle: { ...typography.h3 },
  modalMsg: { ...typography.body, marginTop: 8, lineHeight: 20 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  modalBtn: { flex: 1 },
});
