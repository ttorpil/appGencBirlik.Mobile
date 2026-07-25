import React, { useState, useEffect } from 'react';
import {
    View,
    ScrollView,
    Image,
    StyleSheet,
    Dimensions,
    Text,
    TouchableOpacity,
} from 'react-native';
import { Banner } from '../types';

interface SliderBannerProps {
    banners: Banner[];
    onBannerPress?: (banner: Banner) => void;
}

const { width } = Dimensions.get('window');
const BANNER_HEIGHT = 200;

export const SliderBanner: React.FC<SliderBannerProps> = ({
    banners,
    onBannerPress,
}) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (banners.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex(prev => (prev + 1) % banners.length);
        }, 5000); // 5 saniye sonra değiştir

        return () => clearInterval(interval);
    }, [banners.length]);

    if (banners.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text>Slider bulunamadı</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={event => {
                    const contentOffsetX = event.nativeEvent.contentOffset.x;
                    const index = Math.round(contentOffsetX / width);
                    setCurrentIndex(index);
                }}
            >
                {banners.map((banner, index) => (
                    <TouchableOpacity
                        key={banner.id}
                        activeOpacity={0.8}
                        onPress={() => onBannerPress?.(banner)}
                    >
                        <Image
                            source={{ uri: banner.imageUrl }}
                            style={styles.bannerImage}
                        />
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Indicator Dots */}
            {banners.length > 1 && (
                <View style={styles.dotsContainer}>
                    {banners.map((_, index) => (
                        <View
                            key={`dot-${index}`}
                            style={[
                                styles.dot,
                                index === currentIndex && styles.activeDot,
                            ]}
                        />
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: BANNER_HEIGHT,
        marginBottom: 16,
    },
    emptyContainer: {
        width: '100%',
        height: BANNER_HEIGHT,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        marginBottom: 16,
    },
    bannerImage: {
        width: width,
        height: BANNER_HEIGHT,
        resizeMode: 'cover',
    },
    dotsContainer: {
        position: 'absolute',
        bottom: 10,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: '#fff',
        width: 10,
        height: 10,
        borderRadius: 5,
    },
});
