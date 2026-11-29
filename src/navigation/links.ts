import { Linking } from 'react-native';
import { Article, ContentType } from '../types';
import { WEBSITE_URL } from '../theme';

/** Sekmeler arası navigasyon için gevşek tip (bottom tab + iç içe stack'ler). */
type AnyNavigation = { navigate: (...args: any[]) => void };

export const openArticle = (navigation: AnyNavigation, slug: string, contentType: number) => {
  if (contentType === ContentType.Announcement) {
    navigation.navigate('Announcements', {
      screen: 'AnnouncementDetail',
      params: { slug },
      initial: false,
    });
  } else {
    navigation.navigate('News', {
      screen: 'NewsDetail',
      params: { slug },
      initial: false,
    });
  }
};

export const openArticleCard = (navigation: AnyNavigation, article: Article) => {
  if (article.slug) {
    openArticle(navigation, article.slug, article.contentType);
  }
};

/** Web sitesindeki karşılığı (paylaşım için). */
export const articleWebUrl = (slug: string, contentType: number) =>
  `${WEBSITE_URL}/${contentType === ContentType.Announcement ? 'duyuru' : 'haber'}/${slug}`;

/**
 * Banner gibi yerlerden gelen site yollarını uygulama içinde açar;
 * tanınmayan yolları tarayıcıda açar.
 */
export const openSitePath = (navigation: AnyNavigation, target?: string | null) => {
  if (!target) {
    return;
  }
  const path = target.replace(/^https?:\/\/(www\.)?gencbirlik\.org\.tr/i, '');
  const match = path.match(/^\/(haber|duyuru)\/([^/?#]+)/);
  if (match) {
    openArticle(
      navigation,
      match[2],
      match[1] === 'duyuru' ? ContentType.Announcement : ContentType.News,
    );
    return;
  }
  if (path === '/haberler') {
    navigation.navigate('News');
    return;
  }
  if (path === '/duyurular') {
    navigation.navigate('Announcements');
    return;
  }
  if (path.startsWith('/subeler')) {
    navigation.navigate('Branches');
    return;
  }
  const url = path.startsWith('/') ? `${WEBSITE_URL}${path}` : target;
  Linking.openURL(url).catch(err => console.warn('Link açılamadı:', err));
};
