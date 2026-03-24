import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/colors";
import { FieldCard } from "@/src/components/FieldCard";
import { Field, MOCK_FIELDS } from "@/src/mock/fields";
import { useFavoritesStore } from "@/src/store/favoritesStore";

type SortFilter = "Hammasi" | "Eng yaqinlari" | "Bo'sh hozir" | "Arzon" | "Qimmat" | "Yuqori reyting" | "Sevimlilar";

interface FilterDef {
  key: SortFilter;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
  dotColor?: string;
}

const FILTERS: FilterDef[] = [
  { key: "Hammasi" },
  { key: "Sevimlilar", icon: "heart" },
  { key: "Eng yaqinlari", icon: "navigate" },
  { key: "Bo'sh hozir", dotColor: COLORS.primary },
  { key: "Arzon", icon: "arrow-down" },
  { key: "Qimmat", icon: "arrow-up" },
  { key: "Yuqori reyting", icon: "star" },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDist(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

function applyFilter(
  fields: Field[],
  filter: SortFilter,
  query: string,
  userCoords: { lat: number; lng: number } | null,
  favoriteIds: string[]
): { field: Field; distKm?: number }[] {
  let result = [...fields];

  if (query.trim()) {
    const q = query.toLowerCase();
    result = result.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q)
    );
  }

  switch (filter) {
    case "Eng yaqinlari": {
      if (!userCoords) return result.map((f) => ({ field: f }));
      const withDist = result.map((f) => ({
        field: f,
        distKm: haversineKm(userCoords.lat, userCoords.lng, f.lat, f.lng),
      }));
      return withDist.sort((a, b) => a.distKm! - b.distKm!);
    }
    case "Bo'sh hozir":
      return result.filter((f) => f.isAvailableNow).map((f) => ({ field: f }));
    case "Arzon":
      return result
        .sort((a, b) => a.pricePerHour - b.pricePerHour)
        .map((f) => ({ field: f }));
    case "Qimmat":
      return result
        .sort((a, b) => b.pricePerHour - a.pricePerHour)
        .map((f) => ({ field: f }));
    case "Yuqori reyting":
      return result
        .sort((a, b) => b.rating - a.rating)
        .map((f) => ({ field: f }));
    default:
      return result.map((f) => ({ field: f }));
  }
}

function AnimatedCard({ children, index }: { children: React.ReactNode; index: number }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, delay: index * 55, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 300, delay: index * 55, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

type LocationStatus = "idle" | "requesting" | "granted" | "denied";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<SortFilter>("Hammasi");
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const inputRef = useRef<TextInput>(null);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const headerAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, []);

  const handleFilterSelect = async (filter: SortFilter) => {
    if (filter === "Eng yaqinlari") {
      if (locationStatus === "denied") {
        setActiveFilter("Eng yaqinlari");
        return;
      }
      if (locationStatus === "granted" && userCoords) {
        setActiveFilter("Eng yaqinlari");
        return;
      }
      setLocationStatus("requesting");
      setActiveFilter("Eng yaqinlari");
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setLocationStatus("denied");
          return;
        }
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setUserCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
        setLocationStatus("granted");
      } catch {
        setLocationStatus("denied");
      }
    } else {
      setActiveFilter(filter);
    }
  };

  const results = useMemo(
    () => applyFilter(MOCK_FIELDS, activeFilter, query, userCoords),
    [query, activeFilter, userCoords]
  );

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [
              { translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) },
            ],
          },
        ]}
      >
        <Text style={styles.title}>Qidiruv</Text>

        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={16} color={COLORS.textMuted} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            placeholder="Maydon yoki manzil..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={COLORS.textMuted} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          {FILTERS.map((f) => {
            const isActive = activeFilter === f.key;
            const isLocation = f.key === "Eng yaqinlari";
            const isRequesting = isLocation && locationStatus === "requesting";
            const isDenied = isLocation && locationStatus === "denied";

            return (
              <Pressable
                key={f.key}
                onPress={() => handleFilterSelect(f.key)}
                style={[
                  styles.filterPill,
                  isActive && styles.filterPillActive,
                  isDenied && styles.filterPillDenied,
                ]}
              >
                {isRequesting ? (
                  <ActivityIndicator size={11} color={COLORS.white} />
                ) : f.dotColor ? (
                  <View
                    style={[
                      styles.filterDot,
                      { backgroundColor: isActive ? COLORS.white : f.dotColor },
                    ]}
                  />
                ) : f.icon ? (
                  <Ionicons
                    name={f.icon}
                    size={11}
                    color={
                      isDenied
                        ? COLORS.red
                        : isActive
                        ? COLORS.white
                        : f.icon === "star"
                        ? COLORS.yellow
                        : COLORS.textMuted
                    }
                  />
                ) : null}
                <Text
                  style={[
                    styles.filterText,
                    isActive && styles.filterTextActive,
                    isDenied && styles.filterTextDenied,
                  ]}
                >
                  {f.key}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {activeFilter === "Eng yaqinlari" && locationStatus === "denied" && (
          <View style={styles.locationErrorBar}>
            <Ionicons name="warning-outline" size={13} color={COLORS.red} />
            <Text style={styles.locationErrorText}>
              Joylashuv ruxsati berilmadi. Qurilma sozlamalaridan yoqing.
            </Text>
          </View>
        )}

        {activeFilter === "Eng yaqinlari" && locationStatus === "requesting" && (
          <View style={styles.locationLoadingBar}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.locationLoadingText}>Joylashuv aniqlanmoqda...</Text>
          </View>
        )}
      </Animated.View>

      <View style={styles.resultsBar}>
        <Text style={styles.resultsCount}>
          <Text style={styles.resultsNum}>{results.length}</Text> ta maydon
          {activeFilter === "Eng yaqinlari" && userCoords && (
            <Text style={styles.resultsSub}> · yaqinlik bo'yicha</Text>
          )}
        </Text>
        {activeFilter !== "Hammasi" && (
          <Pressable onPress={() => setActiveFilter("Hammasi")} style={styles.clearFilter}>
            <Text style={styles.clearFilterText}>Tozalash</Text>
            <Ionicons name="close" size={12} color={COLORS.primary} />
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        {results.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={32} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Natija topilmadi</Text>
            <Text style={styles.emptyText}>
              Boshqa kalit so'z yoki filtr bilan urinib ko'ring
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {results.map(({ field, distKm }, i) => (
              <AnimatedCard key={field.id} index={i}>
                <FieldCard
                  field={field}
                  variant="list"
                  distanceLabel={
                    activeFilter === "Eng yaqinlari" && distKm !== undefined
                      ? formatDist(distKm)
                      : undefined
                  }
                />
              </AnimatedCard>
            ))}
          </View>
        )}

        <View style={{ height: isWeb ? 34 : insets.bottom + 90 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: 20, paddingBottom: 0, gap: 12 },
  title: {
    fontSize: 26,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: COLORS.text,
  },
  filterScroll: {},
  filterContent: { gap: 7, paddingBottom: 2 },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundCard,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillDenied: {
    borderColor: "rgba(239, 68, 68, 0.3)",
    backgroundColor: "rgba(239, 68, 68, 0.05)",
  },
  filterDot: { width: 6, height: 6, borderRadius: 3 },
  filterText: {
    fontSize: 12,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.textSecondary,
  },
  filterTextActive: { color: COLORS.white },
  filterTextDenied: { color: COLORS.red },

  locationErrorBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(239, 68, 68, 0.07)",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.15)",
    marginBottom: 2,
  },
  locationErrorText: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    color: COLORS.red,
    flex: 1,
    lineHeight: 17,
  },
  locationLoadingBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 2,
  },
  locationLoadingText: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textSecondary,
  },

  resultsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  resultsCount: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
  },
  resultsNum: { fontFamily: "Nunito_700Bold", color: COLORS.text },
  resultsSub: { color: COLORS.textMuted },
  clearFilter: { flexDirection: "row", alignItems: "center", gap: 4 },
  clearFilterText: {
    fontSize: 12,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.primary,
  },

  scroll: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 12 },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: COLORS.backgroundCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Nunito_700Bold",
    color: COLORS.text,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
});
