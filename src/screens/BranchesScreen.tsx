import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, RefreshControl } from 'react-native';
import { api, unwrap } from '../services/api';
import { useApi } from '../hooks/useApi';
import { PageHero } from '../components/PageHero';
import { LoadingView, ErrorView, EmptyView } from '../components/StateViews';
import { MapPinIcon, SearchIcon, UsersIcon } from '../components/Icons';
import { Branch } from '../types';
import { colors, radius, shadow, spacing } from '../theme';

const normalize = (s: string) => s.toLocaleLowerCase('tr-TR').trim();

export const BranchesScreen = () => {
  const { data, loading, refreshing, error, reload, refresh } = useApi(async () =>
    unwrap<Branch[]>(await api.getBranches()),
  );
  const [query, setQuery] = useState('');

  const branches = useMemo(() => {
    const all = [...(data || [])].sort((a, b) => a.cityName.localeCompare(b.cityName, 'tr'));
    const q = normalize(query);
    if (!q) {
      return all;
    }
    return all.filter(
      b => normalize(b.cityName).includes(q) || normalize(b.managerName || '').includes(q),
    );
  }, [data, query]);

  if (loading && !data) {
    return <LoadingView />;
  }
  if (error && !data) {
    return <ErrorView message={error} onRetry={reload} />;
  }

  return (
    <FlatList
      style={styles.container}
      data={branches}
      keyExtractor={b => b.slug}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.navy]} />
      }
      ListHeaderComponent={
        <>
          <PageHero
            title="Şubeler"
            subtitle={`Türkiye genelinde ${data?.length ?? 0} ilde şubelerimiz`}
          />
          <View style={styles.searchBox}>
            <SearchIcon />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="İl veya yönetici ara"
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.pin}>
            <MapPinIcon color={colors.navy} size={20} />
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.city}>{item.cityName.toLocaleUpperCase('tr-TR')}</Text>
            {item.managerName ? (
              <View style={styles.managerRow}>
                <UsersIcon color={colors.textMuted} size={14} />
                <Text style={styles.manager}>{item.managerName}</Text>
              </View>
            ) : null}
          </View>
        </View>
      )}
      ListEmptyComponent={<EmptyView message="Aramanızla eşleşen şube bulunamadı" />}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: -spacing.lg,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    ...shadow.card,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    fontSize: 15,
    color: colors.text,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pin: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.goldTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  cardBody: {
    flex: 1,
  },
  city: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 0.3,
  },
  managerRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  manager: {
    marginLeft: 6,
    fontSize: 13,
    color: colors.textMuted,
  },
});
