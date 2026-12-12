/**
 * Tam ekran görsel görüntüleyici: iki parmakla yakınlaştırma, yakınlaştırılmışken
 * sürükleme, çift dokunuşla 1x / 2.5x arası geçiş ve aşağı kaydırarak kapatma.
 * Ek bağımlılık kullanmaz (PanResponder + Animated).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  PanResponder,
  Pressable,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const DOUBLE_TAP_MS = 280;
const DISMISS_DISTANCE = 120;

interface Props {
  uri: string | null;
  onClose: () => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type Touch = { pageX: number; pageY: number };
const distance = (a: Touch, b: Touch) => Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);

const CloseIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M6 6l12 12M18 6L6 18" stroke={colors.textOnNavy} strokeWidth={2.4} strokeLinecap="round" />
  </Svg>
);

export const ImageViewer = ({ uri, onClose }: Props) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [ratio, setRatio] = useState<number | null>(null);

  useEffect(() => {
    if (!uri) {
      return;
    }
    let cancelled = false;
    setRatio(null);
    Image.getSize(
      uri,
      (w, h) => !cancelled && w > 0 && h > 0 && setRatio(w / h),
      () => !cancelled && setRatio(width / height),
    );
    return () => {
      cancelled = true;
    };
  }, [uri, width, height]);

  // Görselin ekranda "contain" ile kapladığı alan.
  const imageSize = useMemo(() => {
    const r = ratio ?? width / height;
    return r > width / height ? { w: width, h: width / r } : { w: height * r, h: height };
  }, [ratio, width, height]);

  const scale = useRef(new Animated.Value(1)).current;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const dismissY = useRef(new Animated.Value(0)).current;

  // Animated.Value'ların son değerleri (render'dan bağımsız).
  const g = useRef({
    scale: 1,
    x: 0,
    y: 0,
    startScale: 1,
    startX: 0,
    startY: 0,
    startDist: 0,
    touches: 0,
    moved: false,
    lastTap: 0,
  }).current;

  const sizeRef = useRef(imageSize);
  sizeRef.current = imageSize;
  const screenRef = useRef({ width, height });
  screenRef.current = { width, height };
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const bounds = (s: number) => {
    const { w, h } = sizeRef.current;
    const { width: sw, height: sh } = screenRef.current;
    return {
      x: Math.max(0, (w * s - sw) / 2),
      y: Math.max(0, (h * s - sh) / 2),
    };
  };

  const apply = (s: number, x: number, y: number, animated: boolean) => {
    g.scale = s;
    g.x = x;
    g.y = y;
    if (animated) {
      Animated.parallel([
        Animated.spring(scale, { toValue: s, useNativeDriver: true, bounciness: 0 }),
        Animated.spring(tx, { toValue: x, useNativeDriver: true, bounciness: 0 }),
        Animated.spring(ty, { toValue: y, useNativeDriver: true, bounciness: 0 }),
      ]).start();
    } else {
      scale.setValue(s);
      tx.setValue(x);
      ty.setValue(y);
    }
  };

  const reset = () => {
    apply(1, 0, 0, false);
    dismissY.setValue(0);
    g.lastTap = 0;
  };

  useEffect(() => {
    if (uri) {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri]);

  const beginGesture = (touches: Touch[]) => {
    g.touches = touches.length;
    g.startScale = g.scale;
    g.startX = g.x;
    g.startY = g.y;
    g.startDist = touches.length >= 2 ? distance(touches[0], touches[1]) : 0;
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: evt => {
          g.moved = false;
          beginGesture(evt.nativeEvent.touches as Touch[]);
        },
        onPanResponderMove: (evt, gs) => {
          const touches = evt.nativeEvent.touches as Touch[];
          if (touches.length !== g.touches) {
            // Parmak sayısı değişti: yeni başlangıç noktası al.
            beginGesture(touches);
            g.startX -= gs.dx;
            g.startY -= gs.dy;
          }
          if (Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4) {
            g.moved = true;
          }
          if (touches.length >= 2 && g.startDist > 0) {
            const s = clamp(
              (g.startScale * distance(touches[0], touches[1])) / g.startDist,
              MIN_SCALE * 0.8,
              MAX_SCALE,
            );
            const b = bounds(s);
            apply(s, clamp(g.startX + gs.dx, -b.x, b.x), clamp(g.startY + gs.dy, -b.y, b.y), false);
          } else if (g.scale > 1.01) {
            const b = bounds(g.scale);
            apply(
              g.scale,
              clamp(g.startX + gs.dx, -b.x, b.x),
              clamp(g.startY + gs.dy, -b.y, b.y),
              false,
            );
          } else {
            dismissY.setValue(gs.dy);
          }
        },
        onPanResponderRelease: (evt, gs) => {
          // Çift dokunuş
          if (!g.moved) {
            const now = Date.now();
            if (now - g.lastTap < DOUBLE_TAP_MS) {
              g.lastTap = 0;
              if (g.scale > 1.01) {
                apply(1, 0, 0, true);
              } else {
                const { width: sw, height: sh } = screenRef.current;
                const s = DOUBLE_TAP_SCALE;
                const b = bounds(s);
                // Dokunulan noktayı merkeze yaklaştır.
                const x = clamp((sw / 2 - evt.nativeEvent.pageX) * (s - 1), -b.x, b.x);
                const y = clamp((sh / 2 - evt.nativeEvent.pageY) * (s - 1), -b.y, b.y);
                apply(s, x, y, true);
              }
            } else {
              g.lastTap = now;
            }
            return;
          }
          if (g.scale < 1) {
            apply(1, 0, 0, true);
            return;
          }
          if (g.scale <= 1.01) {
            if (Math.abs(gs.dy) > DISMISS_DISTANCE || Math.abs(gs.vy) > 1.2) {
              onCloseRef.current();
            } else {
              Animated.spring(dismissY, { toValue: 0, useNativeDriver: true }).start();
            }
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const backdropOpacity = dismissY.interpolate({
    inputRange: [-300, 0, 300],
    outputRange: [0.3, 1, 0.3],
    extrapolate: 'clamp',
  });

  return (
    <Modal
      visible={!!uri}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: backdropOpacity }]} />
      <View style={StyleSheet.absoluteFill} {...responder.panHandlers}>
        {uri ? (
          <Animated.View
            style={[
              styles.center,
              {
                transform: [
                  { translateY: dismissY },
                  { translateX: tx },
                  { translateY: ty },
                  { scale },
                ],
              },
            ]}
          >
            <Image
              source={{ uri }}
              style={{ width: imageSize.w, height: imageSize.h }}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
          </Animated.View>
        ) : null}
      </View>
      <Pressable
        onPress={onClose}
        hitSlop={12}
        style={[styles.close, { top: Math.max(insets.top, StatusBar.currentHeight ?? 0) + 12 }]}
        accessibilityRole="button"
        accessibilityLabel="Kapat"
      >
        <CloseIcon />
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: '#000000',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  close: {
    position: 'absolute',
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
});
