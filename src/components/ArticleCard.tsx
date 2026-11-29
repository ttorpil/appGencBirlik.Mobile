import React from 'react';
import { View, Text, Image, StyleSheet, Pressable, StyleProp, ViewStyle } from 'react-native';
import { formatDate } from '../utils/dateFormatter';
import { Article } from '../types';
import { colors, radius, shadow, spacing, typography } from '../theme';
import { ChevronRightIcon } from './Icons';

type Variant = 'news' | 'poster' | 'compact';

interface ArticleCardProps {
  article: Article;
  onPress?: (article: Article) => void;
  /**
   * news:    yatay görselli tam kart (haberler)
   * poster:  dikey afiş görselli kart (duyurular)
   * compact: solda küçük görsel, sağda başlık (anasayfa listeleri)
   */
  variant?: Variant;
  style?: StyleProp<ViewStyle>;
}

/** Özet metinlerindeki t.co gibi çıplak linkleri ve fazla boşlukları temizler. */
const cleanSummary = (text?: string | null) =>
  (text || '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  onPress,
  variant = 'news',
  style,
}) => {
  const date = formatDate(article.startDate || article.publishDate || article.createdDate);
  const summary = cleanSummary(article.summary);

  if (variant === 'compact') {
    return (
      <Pressable
        onPress={() => onPress?.(article)}
        style={({ pressed }) => [styles.card, styles.compact, pressed && styles.pressed, style]}
        accessibilityRole="button"
        accessibilityLabel={article.title}
      >
        {article.imageUrl ? (
          <Image source={{ uri: article.imageUrl }} style={styles.compactImage} />
        ) : (
          <View style={[styles.compactImage, styles.placeholder]} />
        )}
        <View style={styles.compactBody}>
          <Text style={typography.date}>{date}</Text>
          <Text style={[typography.cardTitle, styles.compactTitle]} numberOfLines={3}>
            {article.title}
          </Text>
        </View>
      </Pressable>
    );
  }

  const isPoster = variant === 'poster';

  return (
    <Pressable
      onPress={() => onPress?.(article)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
      accessibilityRole="button"
      accessibilityLabel={article.title}
    >
      {article.imageUrl ? (
        <Image
          source={{ uri: article.imageUrl }}
          style={isPoster ? styles.posterImage : styles.newsImage}
        />
      ) : (
        <View style={[isPoster ? styles.posterImage : styles.newsImage, styles.placeholder]} />
      )}
      <View style={styles.body}>
        <Text style={typography.date}>{date}</Text>
        <Text style={[typography.cardTitle, styles.title]} numberOfLines={isPoster ? 3 : 2}>
          {article.title}
        </Text>
        {!isPoster && summary ? (
          <Text style={styles.summary} numberOfLines={2}>
            {summary}
          </Text>
        ) : null}
        <View style={styles.readMore}>
          <Text style={styles.readMoreText}>Devamını Oku</Text>
          <ChevronRightIcon size={14} />
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  pressed: {
    opacity: 0.85,
  },
  placeholder: {
    backgroundColor: colors.navyTint,
  },
  newsImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: colors.border,
  },
  posterImage: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: colors.border,
  },
  body: {
    padding: spacing.md,
  },
  title: {
    marginTop: spacing.xs,
  },
  summary: {
    marginTop: spacing.xs,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  readMore: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
    marginRight: 2,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  compactImage: {
    width: 112,
    minHeight: 84,
    backgroundColor: colors.border,
  },
  compactBody: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
  compactTitle: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 19,
  },
});
