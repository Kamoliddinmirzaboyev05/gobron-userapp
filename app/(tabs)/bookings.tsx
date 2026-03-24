import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/colors";
import { BookingCard } from "@/src/components/BookingCard";
import { BookingStatus } from "@/src/mock/bookings";
import { useBookingStore } from "@/src/store/bookingStore";

type Filter = "Hammasi" | "Kutilmoqda" | "Tasdiqlangan" | "Yakunlangan" | "Bekor qilingan";

const STATUS_MAP: Record<Filter, BookingStatus | null> = {
  Hammasi: null,
  Kutilmoqda: "pending",
  Tasdiqlangan: "confirmed",
  Yakunlangan: "completed",
  "Bekor qilingan": "cancelled",
};

const FILTERS: Filter[] = ["Hammasi", "Kutilmoqda", "Tasdiqlangan", "Yakunlangan", "Bekor qilingan"];

function AnimatedCard({ children, index }: { children: React.ReactNode; index: number }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, delay: index * 60, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 300, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const bookings = useBookingStore((s) => s.bookings);
  const [activeFilter, setActiveFilter] = useState<Filter>("Hammasi");
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const headerAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, []);

  const filtered = bookings.filter((b) => {
    const status = STATUS_MAP[activeFilter];
    return !status || b.status === status;
  });

  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Animated.View
        style={{
          opacity: headerAnim,
          transform: [
            {
              translateY: headerAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-8, 0],
              }),
            },
          ],
        }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Bandliklarim</Text>
          {pendingCount > 0 && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>{pendingCount} kutilmoqda</Text>
            </View>
          )}
        </View>
      </Animated.View>

      <Animated.View style={{ opacity: headerAnim }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContent}
        >
          {FILTERS.map((f) => {
            const isActive = activeFilter === f;
            const count =
              f === "Hammasi"
                ? bookings.length
                : bookings.filter((b) => b.status === STATUS_MAP[f]).length;
            return (
              <Pressable
                key={f}
                onPress={() => setActiveFilter(f)}
                style={[styles.filterPill, isActive && styles.filterPillActive]}
              >
                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                  {f}
                </Text>
                {count > 0 && (
                  <View
                    style={[
                      styles.filterCount,
                      { backgroundColor: isActive ? "rgba(255,255,255,0.25)" : COLORS.backgroundInput },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterCountText,
                        { color: isActive ? COLORS.white : COLORS.textMuted },
                      ]}
                    >
                      {count}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      <View style={styles.divider} />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="calendar-outline" size={32} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Bandlik topilmadi</Text>
            <Text style={styles.emptyText}>
              Futbol maydonlarini band qiling va bu yerda kuzating
            </Text>
            <Pressable
              onPress={() => router.push("/(tabs)")}
              style={({ pressed }) => [styles.bookBtn, pressed && styles.pressed]}
            >
              <Text style={styles.bookBtnText}>Maydon topish</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {filtered.map((b, i) => (
              <AnimatedCard key={b.id} index={i}>
                <BookingCard booking={b} />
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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  title: {
    fontSize: 26,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  pendingBadge: {
    backgroundColor: "rgba(234, 179, 8, 0.15)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  pendingBadgeText: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    color: COLORS.yellow,
  },
  filterScroll: {},
  filterContent: {
    paddingHorizontal: 20,
    gap: 7,
    paddingBottom: 4,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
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
  filterText: {
    fontSize: 12,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  filterCount: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    minWidth: 18,
    alignItems: "center",
  },
  filterCountText: {
    fontSize: 10,
    fontFamily: "Nunito_700Bold",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 8,
    marginBottom: 0,
  },
  scroll: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 12 },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 12,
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
  bookBtn: {
    marginTop: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  bookBtnText: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: COLORS.white,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
