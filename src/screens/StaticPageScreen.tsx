import React from 'react';
import { ScrollView, View, StyleSheet, RefreshControl } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api, unwrap } from '../services/api';
import { useApi } from '../hooks/useApi';
import { HtmlContent } from '../components/HtmlContent';
import { PageHero } from '../components/PageHero';
import { LoadingView, ErrorView } from '../components/StateViews';
import { StaticPage } from '../types';
import { colors, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<any, 'StaticPage'>;

/** Backend'deki statik sayfalar: hakkimizda, komisyonlar, ... */
export const StaticPageScreen = ({ route }: Props) => {
  const { slug, title, subtitle } = (route.params || {}) as {
    slug: string;
    title?: string;
    subtitle?: string;
  };
  const { data, loading, refreshing, error, reload, refresh } = useApi(
    async () => unwrap<StaticPage>(await api.getStaticPage(slug)),
    [slug],
  );

  if (loading && !data) {
    return <LoadingView />;
  }
  if (error || !data) {
    return <ErrorView message={error || 'Sayfa bulunamadı'} onRetry={reload} />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.navy]} />
      }
    >
      <PageHero title={data.title || title || ''} subtitle={subtitle} />
      <View style={styles.card}>
        <HtmlContent html={data.content} />
      </View>
    </ScrollView>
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
  card: {
    margin: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});
