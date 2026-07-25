import React, { useEffect, useState } from 'react';
import {
    View,
    ScrollView,
    Text,
    ActivityIndicator,
    Alert,
    Image,
    StyleSheet,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { formatDate } from '../utils/dateFormatter';
import { Article } from '../types';

type DetailScreenProps = NativeStackScreenProps<any, 'NewsDetail' | 'AnnouncementDetail'>;

const DetailScreen: React.FC<DetailScreenProps> = ({ route }) => {
    const slug = (route?.params as any)?.slug || '';
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const cleanHtml = (html: string): string => {
        if (!html) return '';
        return html
            .replace(/<[^>]*>/g, '') // Remove HTML tags
            .replace(/&nbsp;/g, ' ') // Replace nbsp with space
            .replace(/&quot;/g, '"') // Replace &quot;
            .replace(/&apos;/g, "'") // Replace &apos;
            .replace(/&amp;/g, '&') // Replace &amp;
            .replace(/&#\d+;/g, '') // Remove numeric entities
            .replace(/\s+/g, ' ') // Replace multiple spaces with single space
            .trim();
    };

    useEffect(() => {
        const fetchArticleDetails = async () => {
            if (!slug) {
                setError('Slug gerekli');
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                setError(null);
                const response = await api.getArticleDetails(slug);
                setArticle(response.data.data);
            } catch (err: any) {
                setError(err.message || 'Makaleler yüklenirken hata oluştu');
                Alert.alert('Hata', 'Makale detayları yüklenemedi');
            } finally {
                setLoading(false);
            }
        };
        fetchArticleDetails();
    }, [slug]);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#0066cc" />
            </View>
        );
    }

    if (error || !article) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>
                    {error || 'Makale bulunamadı'}
                </Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {article.imageUrl && (
                <Image
                    source={{ uri: article.imageUrl }}
                    style={styles.image}
                    resizeMode="cover"
                />
            )}

            <View style={styles.content}>
                <Text style={styles.title}>{article.title}</Text>

                <Text style={styles.date}>
                    {formatDate(article.startDate || article.publishDate)}
                </Text>

                <Text style={styles.contentText}>{cleanHtml(article.content)}</Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    image: {
        width: '100%',
        height: 250,
    },
    content: {
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    date: {
        fontSize: 14,
        color: '#999',
        marginBottom: 16,
    },
    contentText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
    },
    errorText: {
        fontSize: 16,
        color: '#d9534f',
        textAlign: 'center',
    },
});

export default DetailScreen;
