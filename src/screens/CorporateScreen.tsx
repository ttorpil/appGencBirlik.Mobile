import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSiteSettings } from '../services/siteSettings';
import { SectionHeader } from '../components/SectionHeader';
import { SiteFooter } from '../components/SiteFooter';
import {
  BuildingIcon,
  ChevronRightIcon,
  GlobeIcon,
  InfoIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UsersIcon,
} from '../components/Icons';
import { colors, radius, spacing, WEBSITE_URL } from '../theme';

const open = (url: string) =>
  Linking.openURL(url).catch(err => console.warn('Link açılamadı:', err));

interface RowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  last?: boolean;
}

const Row = ({ icon, title, subtitle, onPress, last }: RowProps) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.pressed]}
    accessibilityRole="button"
  >
    <View style={styles.rowIcon}>{icon}</View>
    <View style={styles.rowBody}>
      <Text style={styles.rowTitle}>{title}</Text>
      {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
    </View>
    <ChevronRightIcon color={colors.textMuted} />
  </Pressable>
);

export const CorporateScreen = () => {
  const navigation = useNavigation<any>();
  const s = useSiteSettings();

  const mapsUrl =
    s.mapUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Birlik Vakfı ${s.address}`)}`;

  return (
    <ScrollView style={styles.container}>
      <SectionHeader title="Kurumsal" />
      <View style={styles.group}>
        <Row
          icon={<InfoIcon />}
          title="Hakkımızda"
          subtitle="Vakfımız, misyonumuz ve vizyonumuz"
          onPress={() =>
            navigation.navigate('StaticPage', {
              slug: 'hakkimizda',
              title: 'Hakkımızda',
              subtitle: 'Vakfımız hakkında',
            })
          }
        />
        <Row
          icon={<UsersIcon />}
          title="Yönetim Kurulu"
          subtitle="Kurul üyeleri ve görevleri"
          onPress={() =>
            navigation.navigate('Department', { slug: 'yonetim-kurulu', title: 'Yönetim Kurulu' })
          }
        />
        <Row
          icon={<BuildingIcon />}
          title="Komisyonlar"
          subtitle="Çalışma komisyonlarımız"
          onPress={() =>
            navigation.navigate('StaticPage', { slug: 'komisyonlar', title: 'Komisyonlar' })
          }
        />
        <Row
          icon={<MapPinIcon />}
          title="Şubeler"
          subtitle="Türkiye geneli şubelerimiz"
          onPress={() => navigation.navigate('Branches')}
          last
        />
      </View>

      <SectionHeader title="İletişim" />
      <View style={styles.group}>
        <Row
          icon={<PhoneIcon />}
          title={s.phone}
          subtitle="Telefon"
          onPress={() => open(`tel:${s.phone.replace(/[^\d+]/g, '')}`)}
        />
        <Row
          icon={<MailIcon />}
          title={s.email}
          subtitle="E-posta"
          onPress={() => open(`mailto:${s.email}`)}
        />
        <Row
          icon={<MapPinIcon />}
          title={s.address}
          subtitle="Haritada göster"
          onPress={() => open(mapsUrl)}
        />
        <Row
          icon={<GlobeIcon />}
          title="gencbirlik.org.tr"
          subtitle="Web sitesi"
          onPress={() => open(WEBSITE_URL)}
          last
        />
      </View>

      <SiteFooter />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  group: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.navyTint,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.goldTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  rowBody: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  rowSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
});
