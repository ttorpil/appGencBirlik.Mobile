import React, { useLayoutEffect, useState } from 'react';
import { View, ScrollView, Text, Image, StyleSheet, Pressable, Share } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api, unwrap } from '../services/api';
import { useApi } from '../hooks/useApi';
import { formatDate } from '../utils/dateFormatter';
import { HtmlContent } from '../components/HtmlContent';
import { ImageViewer } from '../components/ImageViewer';
import { LoadingView, ErrorView } from '../components/StateViews';
import { ShareIcon } from '../components/Icons';
import { articleWebUrl } from '../navigation/links';
import { Article, ContentType } from '../types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<any, 'NewsDetail' | 'AnnouncementDetail'>;

const ShareButton = ({ title, url }: { title: string; url: string }) => (
  <Pressable
    onPress={() => Share.share({ message: `${title}\n${url}`, url })}
    hitSlop={10}
    accessibilityRole="button"
    accessibilityLabel="Paylaş"
  >
    <ShareIcon />
  </Pressable>
);

const DetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const slug: string = (route.params as any)?.slug || '';
  const fallbackType =
    route.name === 'AnnouncementDetail' ? ContentType.Announcement : ContentType.News;
  const [viewerUri, setViewerUri] = useState<string | null>(null);

  const { data: article, loading, error, reload } = useApi<Article>(async () => {
    if (!slug) {
      throw new Error('slug yok');
    }
    return unwrap<Article>(await api.getArticleDetails(slug));
  }, [slug]);

  useLayoutEffect(() => {
    if (!article) {
      return;
    }
    const url = articleWebUrl(article.slug || slug, article.contentType ?? fallbackType);
    navigation.setOptions({
      // eslint-disable-next-line react/no-unstable-nested-components
      headerRight: () => <ShareButton title={article.title} url={url} />,
    });
  }, [article, navigation, slug, fallbackType]);

  if (loading && !article) {
    return <LoadingView />;
  }
  if (error || !article) {
    return <ErrorView message={error || 'İçerik bulunamadı'} onRetry={reload} />;
  }

  const isAnnouncement = (article.contentType ?? fallbackType) === ContentType.Announcement;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {article.imageUrl ? (
        <Pressable
          onPress={() => setViewerUri(article.imageUrl ?? null)}
          accessibilityRole="imagebutton"
          accessibilityLabel="Görseli büyüt"
        >
          <Image
            source={{ uri: article.imageUrl }}
            style={isAnnouncement ? styles.posterImage : styles.coverImage}
            resizeMode={isAnnouncement ? 'contain' : 'cover'}
          />
        </Pressable>
      ) : null}
      <View style={styles.body}>
        <View style={styles.metaRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{isAnnouncement ? 'DUYURU' : 'HABER'}</Text>
          </View>
          <Text style={typography.date}>
            {formatDate(article.startDate || article.publishDate || article.createdDate)}
          </Text>
        </View>
        <Text style={styles.title}>{article.title}</Text>
        <View style={styles.underline} />
        {article.content ? (
          <HtmlContent html={article.content} onImagePress={setViewerUri} />
        ) : article.summary ? (
          <Text style={typography.body}>{article.summary}</Text>
        ) : null}
      </View>
      <ImageViewer uri={viewerUri} onClose={() => setViewerUri(null)} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  coverImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: colors.border,
  },
  posterImage: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: colors.navyTint,
  },
  body: {
    padding: spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: colors.gold,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 0.5,
  },
  title: {
    marginTop: spacing.md,
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '800',
    color: colors.navy,
  },
  underline: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    width: 48,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
});

export default DetailScreen;
