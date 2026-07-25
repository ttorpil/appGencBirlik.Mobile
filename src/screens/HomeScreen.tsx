import React, { useState, useEffect } from 'react';
import {
    View,
    ScrollView,
    StyleSheet,
    Text,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../services/api';
import { SliderBanner } from '../components/SliderBanner';
import { ArticleCard } from '../components/ArticleCard';
import { Banner, Article } from '../types';

type HomeScreenNavigationProp = any; // Use any to allow bottom tab navigation

export const HomeScreen = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const [banners, setBanners] = useState<Banner[]>([]);
    const [pinnedAnnouncements, setPinnedAnnouncements] = useState<Article[]>([]);
    const [recentNews, setRecentNews] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadData = async () => {
        try {
            setError(null);
            const [bannersRes, pinnedRes, newsRes] = await Promise.all([
                api.getBanners(),
                api.getPinnedAnnouncements(),
                api.getNews(1, 6),
            ]);

            // Handle banner response
            if (bannersRes.data?.data) {
                setBanners(Array.isArray(bannersRes.data.data) ? bannersRes.data.data : []);
            }

            // Handle pinned announcements
            if (pinnedRes.data?.data) {
                const pinnedData = Array.isArray(pinnedRes.data.data)
                    ? pinnedRes.data.data
                    : pinnedRes.data.data.items || [];
                setPinnedAnnouncements(pinnedData);
            }

            // Handle news
            if (newsRes.data?.data) {
                const newsData = newsRes.data.data.items || [];
                setRecentNews(newsData);
            }
        } catch (err) {
            console.error('Error loading data:', err);
            setError('Veri yüklenirken hata oluştu');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
    };

    const handleAnnouncementPress = (article: Article) => {
        const slug = (article as any).slug || article.title.toLowerCase().replace(/\s+/g, '-');
        // Navigate to Announcements tab via bottom navigator
        (navigation as any).navigate('Announcements', {
            screen: 'AnnouncementDetail',
            params: { slug },
        });
    };

    const handleNewsPress = (article: Article) => {
        const slug = (article as any).slug || article.title.toLowerCase().replace(/\s+/g, '-');
        // Navigate to News tab via bottom navigator
        (navigation as any).navigate('News', {
            screen: 'NewsDetail',
            params: { slug },
        });
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#0066cc" />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            {/* Banners */}
            {banners.length > 0 && <SliderBanner banners={banners} />}

            {/* Recent News */}
            {recentNews.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Son Haberler</Text>
                    {recentNews.map(news => (
                        <ArticleCard
                            key={news.id}
                            article={news}
                            onPress={handleNewsPress}
                        />
                    ))}
                </View>
            )}

            {/* Pinned Announcements */}
            {pinnedAnnouncements.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Önemli Duyurular</Text>
                    {pinnedAnnouncements.map(announcement => (
                        <ArticleCard
                            key={announcement.id}
                            article={announcement}
                            onPress={handleAnnouncementPress}
                        />
                    ))}
                </View>
            )}

            {recentNews.length === 0 && !error && (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Haber bulunamadı</Text>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    section: {
        marginVertical: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        marginLeft: 16,
        marginTop: 12,
        marginBottom: 8,
    },
    errorContainer: {
        backgroundColor: '#fee',
        padding: 12,
        margin: 12,
        borderRadius: 6,
        borderLeftWidth: 4,
        borderLeftColor: '#c33',
    },
    errorText: {
        color: '#c33',
        fontSize: 14,
    },
    emptyContainer: {
        padding: 32,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 14,
        color: '#999',
    },
});
