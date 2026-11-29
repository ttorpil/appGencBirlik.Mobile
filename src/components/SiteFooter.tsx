import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { useSiteSettings } from '../services/siteSettings';
import { Logo } from './Logo';
import { FacebookIcon, InstagramIcon, XIcon, YouTubeIcon } from './Icons';

const open = (url: string) =>
  Linking.openURL(url).catch(err => console.warn('Link açılamadı:', err));

export const SocialLinks = ({ dark = true }: { dark?: boolean }) => {
  const s = useSiteSettings();
  const color = dark ? colors.textOnNavy : colors.navy;
  const items = [
    { label: 'X (Twitter)', url: s.twitter, Icon: XIcon },
    { label: 'Instagram', url: s.instagram, Icon: InstagramIcon },
    { label: 'Facebook', url: s.facebook, Icon: FacebookIcon },
    { label: 'YouTube', url: s.youtube, Icon: YouTubeIcon },
  ].filter(i => i.url);

  return (
    <View style={styles.socialRow}>
      {items.map(({ label, url, Icon }) => (
        <Pressable
          key={label}
          onPress={() => open(url)}
          accessibilityRole="link"
          accessibilityLabel={label}
          hitSlop={6}
          style={({ pressed }) => [
            styles.socialButton,
            dark ? styles.socialOnDark : styles.socialOnLight,
            pressed && styles.pressed,
          ]}
        >
          <Icon color={color} size={20} />
        </Pressable>
      ))}
    </View>
  );
};

export const SiteFooter = () => {
  const s = useSiteSettings();
  return (
    <View style={styles.footer}>
      <Logo variant="light" height={36} />
      <Text style={styles.slogan}>{s.footerText}</Text>
      <SocialLinks />
      <View style={styles.divider} />
      <Text style={styles.copy}>
        © {new Date().getFullYear()} Genç Birlik · Kurumsal · Gençlik · Türkiye
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    marginTop: spacing.xxl,
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  slogan: {
    marginTop: spacing.md,
    color: colors.textOnNavyMuted,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  socialButton: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.sm,
  },
  socialOnDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  socialOnLight: {
    backgroundColor: colors.navyTint,
  },
  pressed: {
    opacity: 0.6,
  },
  divider: {
    alignSelf: 'stretch',
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  copy: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    textAlign: 'center',
  },
});
