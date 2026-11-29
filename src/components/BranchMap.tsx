/**
 * Anasayfa şube haritası: Türkiye il sınırları üzerinde şubesi olan illeri
 * gösterir (gencbirlik.org.tr'deki haritanın mobil karşılığı).
 *
 * Hareket:
 *  - Açılışta şubeli iller sırayla altın rengine boyanır, şube sayısı sayarak artar.
 *  - Kullanıcı dokunana kadar şubeler birkaç saniyede bir sırayla öne çıkarılır.
 *  - Sistemde "hareketi azalt" açıksa animasyonlar atlanır.
 */
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { PROVINCES, Province, TURKEY_ASPECT, TURKEY_VIEWBOX } from '../asssets/turkeyMap';
import { Branch } from '../types';
import { colors, radius, shadow, spacing } from '../theme';
import { ChevronRightIcon, UsersIcon } from './Icons';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const BASE_FILL = '#E2E4EB';
const BRANCH_FILL = '#FFD54F';
const STROKE = '#FFFFFF';
const AUTO_CYCLE_MS = 3200;

const TR_ASCII: Record<string, string> = {
  ç: 'c', ğ: 'g', ı: 'i', i: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u',
};
const toId = (s: string) =>
  s
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıiöşüâîû]/g, c => TR_ASCII[c] || c)
    .replace(/[^a-z0-9]+/g, '');

/** Şubeyi harita iline eşler: önce slug ön eki ("ankara-genc-birlik"), sonra il adı. */
const provinceIdFor = (b: Branch, ids: Set<string>) => {
  const fromSlug = b.slug?.replace(/-genc-birlik$/, '');
  if (fromSlug && ids.has(fromSlug)) {
    return fromSlug;
  }
  const fromName = toId(b.cityName || '');
  return ids.has(fromName) ? fromName : null;
};

/** 81 ilin gri zemini — seçim değiştikçe yeniden çizilmesin diye memo. */
const BaseLayer = memo(() => (
  <G>
    {PROVINCES.map(p => (
      <Path key={p.id} d={p.d} fill={BASE_FILL} stroke={STROKE} strokeWidth={1} />
    ))}
  </G>
));
BaseLayer.displayName = 'BaseLayer';

interface Entry {
  branch: Branch;
  province: Province;
}

interface BranchMapProps {
  branches: Branch[];
  onSeeAll: () => void;
}

export const BranchMap = ({ branches, onSeeAll }: BranchMapProps) => {
  const { width: screenWidth } = useWindowDimensions();
  const mapWidth = screenWidth - spacing.lg * 2 - spacing.md * 2;
  const mapHeight = mapWidth / TURKEY_ASPECT;

  const entries = useMemo<Entry[]>(() => {
    const ids = new Set(PROVINCES.map(p => p.id));
    const byId = new Map(PROVINCES.map(p => [p.id, p]));
    return branches
      .map(b => {
        const id = provinceIdFor(b, ids);
        return id ? { branch: b, province: byId.get(id)! } : null;
      })
      .filter((e): e is Entry => e !== null);
  }, [branches]);

  // Path'in ilk "M x" koordinatına göre batıdan doğuya: hem açılış animasyonu
  // hem otomatik tur haritada soldan sağa akar
  const ordered = useMemo(() => {
    const firstX = (d: string) => parseFloat(d.slice(1)) || 0;
    return [...entries].sort((a, b) => firstX(a.province.d) - firstX(b.province.d));
  }, [entries]);

  const [reduceMotion, setReduceMotion] = useState(false);
  const [selected, setSelected] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [count, setCount] = useState(0);

  const fills = useRef<Animated.Value[]>([]);
  if (fills.current.length !== ordered.length) {
    fills.current = ordered.map(() => new Animated.Value(0));
  }
  const counter = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const chipsRef = useRef<ScrollView>(null);
  const chipX = useRef<number[]>([]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  // Açılış: iller sırayla boyanır, sayaç artar
  useEffect(() => {
    if (ordered.length === 0) {
      return;
    }
    if (reduceMotion) {
      fills.current.forEach(v => v.setValue(1));
      setCount(ordered.length);
      return;
    }
    const id = counter.addListener(({ value }) => setCount(Math.round(value)));
    const stagger = Animated.stagger(
      70,
      fills.current.map(v =>
        Animated.timing(v, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }),
      ),
    );
    const countUp = Animated.timing(counter, {
      toValue: ordered.length,
      duration: 70 * ordered.length + 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    Animated.parallel([stagger, countUp]).start();
    return () => counter.removeListener(id);
  }, [ordered, reduceMotion, counter]);

  // Seçili il: hafif nabız
  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.55, duration: 700, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduceMotion]);

  // Otomatik tur (kullanıcı dokunana kadar)
  useEffect(() => {
    if (!autoCycle || reduceMotion || ordered.length < 2) {
      return;
    }
    const t = setInterval(() => setSelected(i => (i + 1) % ordered.length), AUTO_CYCLE_MS);
    return () => clearInterval(t);
  }, [autoCycle, reduceMotion, ordered.length]);

  // Seçili çipi görünür tut
  useEffect(() => {
    const x = chipX.current[selected];
    if (x !== undefined) {
      chipsRef.current?.scrollTo({ x: Math.max(0, x - spacing.xl), animated: !reduceMotion });
    }
  }, [selected, reduceMotion]);

  const select = (i: number) => {
    setAutoCycle(false);
    setSelected(i);
  };

  if (ordered.length === 0) {
    return null;
  }

  const current = ordered[Math.min(selected, ordered.length - 1)];

  return (
    <View>
      <Text style={styles.lead}>
        Türkiye'nin <Text style={styles.count}>{count}</Text> ilinde gençlerin yanındayız.
      </Text>

      <View style={styles.card}>
        <Svg
          width={mapWidth}
          height={mapHeight}
          viewBox={TURKEY_VIEWBOX}
          accessibilityLabel={`Şube bulunan ${ordered.length} ili gösteren Türkiye haritası`}
        >
          <BaseLayer />
          {ordered.map((e, i) => (
            <AnimatedPath
              key={e.province.id}
              d={e.province.d}
              fill={BRANCH_FILL}
              stroke={STROKE}
              strokeWidth={1}
              opacity={fills.current[i]}
              onPress={() => select(i)}
            />
          ))}
          <AnimatedPath
            d={current.province.d}
            fill={colors.navy}
            stroke={colors.gold}
            strokeWidth={2}
            opacity={pulse}
            onPress={() => setAutoCycle(false)}
          />
        </Svg>

        <Pressable
          onPress={onSeeAll}
          style={({ pressed }) => [styles.info, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${current.branch.cityName} şubesi. Tüm şubeleri gör`}
        >
          <View style={styles.plate}>
            <Text style={styles.plateText}>
              {String(current.province.plate).padStart(2, '0')}
            </Text>
          </View>
          <View style={styles.infoBody}>
            <Text style={styles.city}>
              {current.branch.cityName.toLocaleUpperCase('tr-TR')} ŞUBESİ
            </Text>
            {current.branch.managerName ? (
              <View style={styles.managerRow}>
                <UsersIcon size={13} color={colors.textMuted} />
                <Text style={styles.manager} numberOfLines={1}>
                  {current.branch.managerName}
                </Text>
              </View>
            ) : null}
          </View>
          <ChevronRightIcon color={colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView
        ref={chipsRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {ordered.map((e, i) => {
          const active = i === selected;
          return (
            <Pressable
              key={e.province.id}
              onLayout={ev => {
                chipX.current[i] = ev.nativeEvent.layout.x;
              }}
              onPress={() => select(i)}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {e.branch.cityName}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        onPress={onSeeAll}
        style={({ pressed }) => [styles.seeAll, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.seeAllText}>Tüm Şubeleri Gör</Text>
        <ChevronRightIcon color={colors.navy} size={14} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  lead: {
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
    textAlign: 'center',
    fontSize: 14,
    color: colors.textMuted,
  },
  count: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.navy,
  },
  card: {
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  info: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.7,
  },
  plate: {
    minWidth: 40,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.navy,
    alignItems: 'center',
    marginRight: spacing.md,
  },
  plateText: {
    color: colors.gold,
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 1,
  },
  infoBody: {
    flex: 1,
  },
  city: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 0.3,
  },
  managerRow: {
    marginTop: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  manager: {
    marginLeft: 6,
    fontSize: 13,
    color: colors.textMuted,
    flexShrink: 1,
  },
  chips: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    marginRight: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
  },
  chipTextActive: {
    color: colors.textOnNavy,
  },
  seeAll: {
    alignSelf: 'center',
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.navy,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
    marginRight: 4,
  },
});
