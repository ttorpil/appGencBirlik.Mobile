import React, { useMemo, useState } from 'react';
import { View, Text, Image, FlatList, StyleSheet, RefreshControl, Pressable } from 'react-native';
import { ImageViewer } from '../components/ImageViewer';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api, unwrap } from '../services/api';
import { useApi } from '../hooks/useApi';
import { PageHero } from '../components/PageHero';
import { LoadingView, ErrorView, EmptyView } from '../components/StateViews';
import { Department, DepartmentMember } from '../types';
import { colors, radius, shadow, spacing } from '../theme';

type Props = NativeStackScreenProps<any, 'Department'>;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toLocaleUpperCase('tr-TR');

/** "GÖREV | Alt görev" -> ["GÖREV", "Alt görev"] */
const splitPosition = (position: string) => {
  const [title, ...rest] = position.split('|').map(p => p.trim());
  return { title, detail: rest.join(' · ') };
};

const Avatar = ({ uri, name, size }: { uri?: string | null; name: string; size: number }) => {
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const style = { width: size, height: size, borderRadius: size / 2 };
  if (uri && !failed) {
    return (
      <>
        <Pressable
          onPress={() => setZoomed(true)}
          accessibilityRole="imagebutton"
          accessibilityLabel={`${name} fotoğrafını büyüt`}
        >
          <Image
            source={{ uri }}
            style={[styles.avatar, style]}
            onError={() => setFailed(true)}
            accessibilityIgnoresInvertColors
          />
        </Pressable>
        <ImageViewer uri={zoomed ? uri : null} onClose={() => setZoomed(false)} />
      </>
    );
  }
  return (
    <View style={[styles.avatar, styles.avatarFallback, style]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials(name)}</Text>
    </View>
  );
};

const MemberCard = ({
  member,
  photo,
  featured,
}: {
  member: DepartmentMember;
  photo?: string | null;
  featured?: boolean;
}) => {
  const { title, detail } = splitPosition(member.positionName || '');
  return (
    <View style={[styles.card, featured && styles.featuredCard]}>
      <Avatar uri={photo} name={member.fullName} size={featured ? 112 : 72} />
      <Text style={[styles.name, featured && styles.featuredName]} numberOfLines={2}>
        {member.fullName}
      </Text>
      <View style={styles.bar} />
      <Text style={[styles.position, featured && styles.featuredPosition]} numberOfLines={3}>
        {title}
      </Text>
      {detail ? (
        <Text style={styles.detail} numberOfLines={2}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
};

/** Yönetim kurulu gibi birimlerin üye listesi (/Departments/:slug). */
export const DepartmentScreen = ({ route }: Props) => {
  const { slug, title } = (route.params || {}) as { slug: string; title?: string };
  const { data, loading, refreshing, error, reload, refresh } = useApi(
    async () => unwrap<Department>(await api.getDepartment(slug)),
    [slug],
  );

  const { featured, others, photoFor } = useMemo(() => {
    const members = [...(data?.members || [])].sort(
      (a, b) => a.level - b.level || a.displayOrder - b.displayOrder,
    );
    // Fotoğrafı yüklenmemiş üyeler için backend varsayılan görseli döndürür; o
    // görsel olduğu gibi gösterilir. Baş harf avatarı yalnızca URL yoksa ya da
    // görsel yüklenemezse devreye girer.
    const photo = (m: DepartmentMember) => m.profilePhotoUrl || null;

    const topLevel = members[0]?.level;
    const top = members.filter(m => m.level === topLevel);
    // Tek bir en üst kademe üyesi varsa (Genel Başkan) öne çıkar
    return top.length === 1
      ? { featured: top[0], others: members.slice(1), photoFor: photo }
      : { featured: undefined, others: members, photoFor: photo };
  }, [data]);

  if (loading && !data) {
    return <LoadingView />;
  }
  if (error || !data) {
    return <ErrorView message={error || 'Liste bulunamadı'} onRetry={reload} />;
  }

  return (
    <FlatList
      style={styles.container}
      data={others}
      numColumns={2}
      keyExtractor={m => String(m.employeeId)}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.navy]} />
      }
      ListHeaderComponent={
        <>
          <PageHero
            title={data.departmentName || title || ''}
            subtitle={data.description || undefined}
          />
          {featured ? (
            <View style={styles.featuredWrap}>
              <MemberCard member={featured} photo={photoFor(featured)} featured />
            </View>
          ) : (
            <View style={styles.spacer} />
          )}
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.cell}>
          <MemberCard member={item} photo={photoFor(item)} />
        </View>
      )}
      ListEmptyComponent={featured ? null : <EmptyView message="Üye bulunamadı" />}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  spacer: {
    height: spacing.lg,
  },
  featuredWrap: {
    paddingHorizontal: spacing.xxl,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  row: {
    paddingHorizontal: spacing.lg - spacing.sm / 2,
  },
  cell: {
    flex: 1 / 2,
    paddingHorizontal: spacing.sm / 2,
    marginBottom: spacing.sm,
  },
  card: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  featuredCard: {
    paddingVertical: spacing.xl,
    borderTopWidth: 3,
    borderTopColor: colors.gold,
    ...shadow.card,
  },
  avatar: {
    backgroundColor: colors.border,
  },
  avatarFallback: {
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold,
  },
  initials: {
    color: colors.textOnNavy,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  name: {
    marginTop: spacing.md,
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
  },
  featuredName: {
    fontSize: 19,
  },
  bar: {
    marginVertical: spacing.sm,
    width: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold,
  },
  position: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textAlign: 'center',
    letterSpacing: 0.3,
    lineHeight: 15,
  },
  featuredPosition: {
    fontSize: 13,
    lineHeight: 18,
  },
  detail: {
    marginTop: 2,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
