import React, { useState, useEffect } from 'react';
import {
    View,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Text,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { ArticleCard } from '../components/ArticleCard';
import { Article } from '../types';

type AnnouncementsScreenNavigationProp = NativeStackNavigationProp<any, 'AnnouncementsList'>;

export const AnnouncementsScreen = () => {
    const navigation = useNavigation<AnnouncementsScreenNavigationProp>();
    const [announcements, setAnnouncements] = useState<Article[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadAnnouncements = async (pageNum: number = 1) => {
        try {
            setError(null);
            const response = await api.getAnnouncements(pageNum, 10);

            const announcementData = response.data?.data?.items || [];
            const totalPages = response.data?.data?.totalPages || 1;

            if (pageNum === 1) {
                setAnnouncements(announcementData);
            } else {
                setAnnouncements(prev => [...prev, ...announcementData]);
            }

            setHasMore(pageNum < totalPages);
            setPage(pageNum);
        } catch (err) {
            console.error('Error loading announcements:', err);
            setError('Duyurular yüklenirken hata oluştu');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadAnnouncements(1);
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadAnnouncements(1);
    };

    const loadMore = () => {
        if (!loading && hasMore) {
            loadAnnouncements(page + 1);
        }
    };

    const handleAnnouncementPress = (article: Article) => {
        // Extract slug from title or use a slug property if available
        const slug = (article as any).slug || article.title.toLowerCase().replace(/\s+/g, '-');
        navigation.navigate('AnnouncementDetail', { slug });
    };

    if (loading && announcements.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#0066cc" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            <FlatList
                data={announcements}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <ArticleCard article={item} onPress={handleAnnouncementPress} />
                )}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loading && announcements.length > 0 ? (
                        <View style={styles.footerLoader}>
                            <ActivityIndicator size="small" color="#0066cc" />
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Duyuru bulunamadı</Text>
                        </View>
                    ) : null
                }
                contentContainerStyle={styles.listContent}
            />
        </View>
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
    },
    listContent: {
        paddingVertical: 8,
    },
    footerLoader: {
        paddingVertical: 16,
        alignItems: 'center',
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
