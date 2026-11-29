import React from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, unwrap } from '../services/api';
import { usePaginated } from '../hooks/useApi';
import { ArticleCard } from '../components/ArticleCard';
import { PageHero } from '../components/PageHero';
import { LoadingView, ErrorView, EmptyView, InlineError } from '../components/StateViews';
import { Article, ContentType, PaginatedResponse } from '../types';
import { colors, spacing } from '../theme';

const PAGE_SIZE = 10;

interface Props {
  contentType: number;
}

export const ArticleListScreen = ({ contentType }: Props) => {
  const navigation = useNavigation<any>();
  const isAnnouncement = contentType === ContentType.Announcement;
  const list = usePaginated<Article>(
    async page => {
      const res = isAnnouncement
        ? await api.getAnnouncements(page, PAGE_SIZE)
        : await api.getNews(page, PAGE_SIZE);
      return unwrap<PaginatedResponse<Article>>(res);
    },
    [isAnnouncement],
  );

  if (list.loading && list.items.length === 0) {
    return <LoadingView />;
  }
  if (list.error && list.items.length === 0) {
    return <ErrorView message={list.error} onRetry={list.reload} />;
  }

  const onPress = (a: Article) => {
    if (a.slug) {
      navigation.navigate(isAnnouncement ? 'AnnouncementDetail' : 'NewsDetail', { slug: a.slug });
    }
  };

  return (
    <FlatList
      style={styles.container}
      data={list.items}
      key={isAnnouncement ? 'grid' : 'list'}
      numColumns={isAnnouncement ? 2 : 1}
      keyExtractor={item => String(item.id)}
      columnWrapperStyle={isAnnouncement ? styles.gridRow : undefined}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <PageHero
          title={isAnnouncement ? 'Duyurular' : 'Haberler'}
          subtitle={isAnnouncement ? 'Etkinlik ve seminer duyurularımız' : 'Genç Birlik’ten son gelişmeler'}
        />
      }
      ListHeaderComponentStyle={styles.header}
      renderItem={({ item }) => (
        <View style={isAnnouncement ? styles.gridCell : styles.listCell}>
          <ArticleCard
            article={item}
            variant={isAnnouncement ? 'poster' : 'news'}
            onPress={onPress}
          />
        </View>
      )}
      onEndReached={() => {
        // hata sonrası otomatik tekrar denemeyi engelle; kullanıcı "Tekrar dene"ye basar
        if (!list.error) {
          list.loadMore();
        }
      }}
      onEndReachedThreshold={0.4}
      refreshControl={
        <RefreshControl
          refreshing={list.refreshing}
          onRefresh={list.refresh}
          colors={[colors.navy]}
        />
      }
      ListEmptyComponent={
        <EmptyView message={isAnnouncement ? 'Henüz duyuru yok' : 'Henüz haber yok'} />
      }
      ListFooterComponent={
        list.loadingMore ? (
          <ActivityIndicator style={styles.footerSpinner} color={colors.navy} />
        ) : list.error ? (
          <InlineError message={list.error} onRetry={list.loadMore} />
        ) : null
      }
    />
  );
};

export const NewsScreen = () => <ArticleListScreen contentType={ContentType.News} />;
export const AnnouncementsScreen = () => (
  <ArticleListScreen contentType={ContentType.Announcement} />
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.lg,
  },
  listCell: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  gridRow: {
    paddingHorizontal: spacing.lg - spacing.sm / 2,
  },
  gridCell: {
    flex: 1 / 2,
    paddingHorizontal: spacing.sm / 2,
    marginBottom: spacing.md,
  },
  footerSpinner: {
    marginVertical: spacing.lg,
  },
});
