import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { formatDate } from '../utils/dateFormatter';
import { Article } from '../types';

interface ArticleCardProps {
    article: Article;
    onPress?: (article: Article) => void;
}

const { width } = Dimensions.get('window');

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, onPress }) => {
    return (
        <TouchableOpacity
            style={styles.container}
            activeOpacity={0.8}
            onPress={() => onPress?.(article)}
        >
            {article.imageUrl && (
                <Image
                    source={{ uri: article.imageUrl }}
                    style={styles.image}
                />
            )}
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={2}>
                    {article.title}
                </Text>
                <Text style={styles.summary} numberOfLines={2}>
                    {article.summary || article.content}
                </Text>
                <Text style={styles.date}>{formatDate(article.startDate || article.publishDate)}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 8,
        marginHorizontal: 12,
        marginBottom: 12,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    image: {
        width: '100%',
        height: 150,
        backgroundColor: '#f0f0f0',
    },
    content: {
        padding: 12,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 6,
    },
    summary: {
        fontSize: 12,
        color: '#666',
        marginBottom: 8,
        lineHeight: 18,
    },
    date: {
        fontSize: 11,
        color: '#999',
    },
});
