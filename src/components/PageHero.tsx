import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme';

/** Sitedeki iç sayfa başlığı: lacivert bant + başlık + alt başlık + altın çizgi */
export const PageHero = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <View style={styles.hero}>
    <Text style={styles.title}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    <View style={styles.bar} />
  </View>
);

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.navy,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  title: {
    color: colors.textOnNavy,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textOnNavyMuted,
    fontSize: 14,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  bar: {
    marginTop: spacing.md,
    width: 48,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
});
