import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  Image,
  StyleSheet,
  Text,
  Pressable,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Banner } from '../types';
import { colors, spacing } from '../theme';

interface SliderBannerProps {
  banners: Banner[];
  onBannerPress?: (banner: Banner) => void;
}

const AUTOPLAY_MS = 5000;

export const SliderBanner: React.FC<SliderBannerProps> = ({ banners, onBannerPress }) => {
  const { width } = useWindowDimensions();
  const height = Math.round(width * 0.62);
  const listRef = useRef<FlatList<Banner>>(null);
  const [index, setIndex] = useState(0);
  const userInteracting = useRef(false);

  useEffect(() => {
    if (banners.length < 2) {
      return;
    }
    const timer = setInterval(() => {
      if (userInteracting.current) {
        return;
      }
      setIndex(prev => {
        const next = (prev + 1) % banners.length;
        listRef.current?.scrollToOffset({ offset: next * width, animated: true });
        return next;
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [banners.length, width]);

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
    userInteracting.current = false;
  };

  if (banners.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, { height }]}>
      <FlatList
        ref={listRef}
        data={banners}
        keyExtractor={item => String(item.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => {
          userInteracting.current = true;
        }}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onBannerPress?.(item)}
            accessibilityRole="imagebutton"
            accessibilityLabel={item.title || 'Banner'}
          >
            <Image
              source={{ uri: item.mobileImageUrl || item.imageUrl }}
              style={{ width, height }}
              resizeMode="cover"
            />
            {item.title ? (
              <View style={styles.caption}>
                <Text style={styles.captionText} numberOfLines={2}>
                  {item.title}
                </Text>
              </View>
            ) : null}
          </Pressable>
        )}
      />

      {banners.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {banners.map((b, i) => (
            <View key={String(b.id)} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.navy,
    borderBottomWidth: 3,
    borderBottomColor: colors.gold,
  },
  caption: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl + spacing.xs,
    backgroundColor: 'rgba(20, 30, 71, 0.72)',
  },
  captionText: {
    color: colors.textOnNavy,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  dots: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 3,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.gold,
  },
});
