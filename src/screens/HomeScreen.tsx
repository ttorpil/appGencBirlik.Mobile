import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, unwrap } from '../services/api';
import { useApi } from '../hooks/useApi';
import { SliderBanner } from '../components/SliderBanner';
import { ArticleCard } from '../components/ArticleCard';
import { SectionHeader } from '../components/SectionHeader';
import { SiteFooter } from '../components/SiteFooter';
import { LoadingView, ErrorView } from '../components/StateViews';
import { BranchMap } from '../components/BranchMap';
import { openArticleCard, openSitePath } from '../navigation/links';
import { Article, Banner, Branch, PaginatedResponse } from '../types';
import { colors, spacing } from '../theme';

interface HomeData {
  banners: Banner[];
  news: Article[];
  announcements: Article[];
  branches: Branch[];
}

const settled = <T,>(r: PromiseSettledResult<T>, fallback: T): T =>
  r.status === 'fulfilled' ? r.value : fallback;

const loadHome = async (): Promise<HomeData> => {
  const [banners, news, announcements, branches] = await Promise.allSettled([
    api.getBanners().then(r => unwrap<Banner[]>(r)),
    api.getNews(1, 4).then(r => unwrap<PaginatedResponse<Article>>(r).items),
    api.getAnnouncements(1, 6).then(r => unwrap<PaginatedResponse<Article>>(r).items),
    api.getBranches().then(r => unwrap<Branch[]>(r)),
  ]);
  // Haberler de duyurular da gelmediyse bağlantı sorunu var demektir
  if (news.status === 'rejected' && announcements.status === 'rejected') {
    throw news.reason;
  }
  return {
    banners: [...settled(banners, [])].sort((a, b) => a.displayOrder - b.displayOrder),
    news: settled(news, []),
    announcements: settled(announcements, []),
    branches: settled(branches, []),
  };
};

export const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { data, loading, refreshing, error, reload, refresh } = useApi(loadHome);

  if (loading && !data) {
    return <LoadingView />;
  }
  if (error && !data) {
    return <ErrorView message={error} onRetry={reload} />;
  }

  const { banners = [], news = [], announcements = [], branches = [] } = data || {};
  const [featured, ...otherNews] = news;
  const posterWidth = Math.min(220, width * 0.58);
  const onArticle = (a: Article) => openArticleCard(navigation, a);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.navy]} />
      }
    >
      <SliderBanner banners={banners} onBannerPress={b => openSitePath(navigation, b.targetUrl)} />

      {/* Şubeler: Türkiye haritası */}
      {branches.length > 0 && (
        <>
          <SectionHeader centered title="Türkiye Genelinde Yanınızdayız" />
          <BranchMap branches={branches} onSeeAll={() => navigation.navigate('Branches')} />
        </>
      )}

      {/* Son Haberler */}
      {featured && (
        <>
          <SectionHeader
            title="Son Haberler"
            actionLabel="Tüm Haberler"
            onActionPress={() => navigation.navigate('News')}
          />
          <View style={styles.list}>
            <ArticleCard article={featured} onPress={onArticle} />
            {otherNews.map(item => (
              <ArticleCard
                key={String(item.id)}
                article={item}
                variant="compact"
                onPress={onArticle}
                style={styles.listGap}
              />
            ))}
          </View>
        </>
      )}

      {/* Son Duyurular */}
      {announcements.length > 0 && (
        <>
          <SectionHeader
            title="Son Duyurular"
            actionLabel="Tüm Duyurular"
            onActionPress={() => navigation.navigate('Announcements')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.posterRow}
            snapToInterval={posterWidth + spacing.md}
            decelerationRate="fast"
          >
            {announcements.map(item => (
              <ArticleCard
                key={String(item.id)}
                article={item}
                variant="poster"
                onPress={onArticle}
                style={[styles.poster, { width: posterWidth }]}
              />
            ))}
          </ScrollView>
        </>
      )}

      <SiteFooter />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.85,
  },
  list: {
    paddingHorizontal: spacing.lg,
  },
  listGap: {
    marginTop: spacing.md,
  },
  posterRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  poster: {
    marginRight: spacing.md,
  },
});
