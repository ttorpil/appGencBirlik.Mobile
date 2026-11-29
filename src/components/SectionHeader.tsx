import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, spacing, typography } from '../theme';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
  /** Ortalanmış başlık (sitedeki "Türkiye Genelinde Yanınızdayız" gibi) */
  centered?: boolean;
  subtitle?: React.ReactNode;
}

export const SectionHeader = ({
  title,
  actionLabel,
  onActionPress,
  centered,
  subtitle,
}: SectionHeaderProps) => (
  <View style={[styles.row, centered && styles.centeredRow]}>
    <View style={centered ? styles.centeredTitle : styles.titleWrap}>
      <Text style={[styles.title, centered && styles.textCenter]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, centered && styles.textCenter]}>{subtitle}</Text>
      ) : null}
      <View style={[styles.underline, centered && styles.underlineCentered]} />
    </View>
    {actionLabel && onActionPress ? (
      <Pressable
        onPress={onActionPress}
        hitSlop={10}
        accessibilityRole="link"
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Text style={styles.action}>{actionLabel} →</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  centeredRow: {
    justifyContent: 'center',
  },
  titleWrap: {
    flexShrink: 1,
    paddingRight: spacing.md,
  },
  centeredTitle: {
    alignItems: 'center',
  },
  title: typography.sectionTitle,
  subtitle: {
    marginTop: spacing.xs,
    fontSize: 13,
    color: colors.textMuted,
  },
  textCenter: {
    textAlign: 'center',
  },
  underline: {
    marginTop: spacing.sm,
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
  underlineCentered: {
    width: 48,
  },
  action: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
  },
  pressed: {
    opacity: 0.6,
  },
});
