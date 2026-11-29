import React from 'react';
import { View, Text, ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme';

export const LoadingView = () => (
  <View style={styles.center}>
    <ActivityIndicator size="large" color={colors.navy} />
  </View>
);

export const ErrorView = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <View style={styles.center}>
    <Text style={styles.errorText}>{message}</Text>
    {onRetry ? (
      <Pressable
        onPress={onRetry}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Tekrar Dene</Text>
      </Pressable>
    ) : null}
  </View>
);

export const EmptyView = ({ message }: { message: string }) => (
  <View style={styles.empty}>
    <Text style={styles.emptyText}>{message}</Text>
  </View>
);

/** Kaydırılabilir içerik içinde gösterilen satır içi hata kutusu */
export const InlineError = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <View style={styles.inline}>
    <Text style={styles.inlineText}>{message}</Text>
    {onRetry ? (
      <Pressable onPress={onRetry} hitSlop={8}>
        <Text style={styles.inlineAction}>Tekrar dene</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  errorText: {
    fontSize: 15,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  pressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: colors.textOnNavy,
    fontWeight: '700',
    fontSize: 14,
  },
  empty: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  inline: {
    margin: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.dangerTint,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
  },
  inlineText: {
    color: colors.danger,
    fontSize: 14,
  },
  inlineAction: {
    marginTop: spacing.sm,
    color: colors.danger,
    fontWeight: '700',
  },
});
