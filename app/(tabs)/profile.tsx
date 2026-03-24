import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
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
import { useAuthStore } from "@/src/store/authStore";
import { useBookingStore } from "@/src/store/bookingStore";

const MENU_ITEMS = [
  { icon: "calendar-outline" as const, label: "Bandliklarim", route: "/(tabs)/bookings", badge: null },
  { icon: "heart-outline" as const, label: "Saqlangan maydonlar", route: null, badge: null },
  { icon: "notifications-outline" as const, label: "Bildirishnomalar", route: null, badge: "3" },
  { icon: "shield-checkmark-outline" as const, label: "Xavfsizlik", route: null, badge: null },
  { icon: "help-circle-outline" as const, label: "Yordam markazi", route: null, badge: null },
  { icon: "information-circle-outline" as const, label: "Ilova haqida", route: null, badge: null },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const bookings = useBookingStore((s) => s.bookings);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 380, useNativeDriver: true }).start();
  }, []);

  if (!user) {
    router.replace("/(auth)/login");
    return null;
  }

  const totalBookings = bookings.length;
  const completedBookings = bookings.filter((b) => b.status === "completed").length;
  const pendingBookings = bookings.filter((b) => b.status === "pending").length;

  const handleLogout = () => {
    logout();
    router.replace("/(auth)/login");
  };

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] });

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="automatic">
        <Animated.View style={{ opacity: anim, transform: [{ translateY }] }}>
          <View style={styles.profileSection}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.firstName[0]}{user.lastName[0]}
                </Text>
              </View>
              <View style={styles.telegramDot}>
                <Ionicons name="checkmark" size={9} color={COLORS.white} />
              </View>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user.firstName} {user.lastName}</Text>
              <Text style={styles.profilePhone}>@{user.username}</Text>
              <View style={styles.memberRow}>
                <View style={styles.memberBadge}>
                  <Text style={styles.memberText}>A'zo: 2026 yildan</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{totalBookings}</Text>
              <Text style={styles.statLabel}>Jami</Text>
            </View>
            <View style={[styles.statCard, styles.statHighlight]}>
              <Text style={[styles.statValue, { color: COLORS.primary }]}>{completedBookings}</Text>
              <Text style={styles.statLabel}>Yakunlangan</Text>
            </View>
            <View style={[styles.statCard, pendingBookings > 0 && styles.statWarning]}>
              <Text style={[styles.statValue, pendingBookings > 0 && { color: COLORS.yellow }]}>
                {pendingBookings}
              </Text>
              <Text style={styles.statLabel}>Kutilmoqda</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          style={{
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
              },
            ],
          }}
        >
          <View style={styles.menuCard}>
            {MENU_ITEMS.map((item, idx) => (
              <Pressable
                key={item.label}
                onPress={() => item.route && router.push(item.route as any)}
                style={({ pressed }) => [
                  styles.menuItem,
                  idx < MENU_ITEMS.length - 1 && styles.menuItemBorder,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.menuLeft}>
                  <View style={styles.menuIconWrap}>
                    <Ionicons name={item.icon} size={18} color={COLORS.primary} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <View style={styles.menuRight}>
                  {item.badge && (
                    <View style={styles.badgeWrap}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={15} color={COLORS.border} />
                </View>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [styles.logoutBtn, pressed && styles.pressed]}
          >
            <Ionicons name="log-out-outline" size={18} color={COLORS.red} />
            <Text style={styles.logoutText}>Tizimdan chiqish</Text>
          </Pressable>

          <Text style={styles.version}>GoBron v1.0.0 — O'zbekiston</Text>
        </Animated.View>

        <View style={{ height: isWeb ? 34 : insets.bottom + 90 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 20,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.white,
  },
  telegramDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.telegramBlue,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  profileInfo: { flex: 1, gap: 2 },
  profileName: {
    fontSize: 18,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  profilePhone: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textSecondary,
  },
  memberRow: { marginTop: 2 },
  memberBadge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.backgroundInput,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  memberText: {
    fontSize: 11,
    fontFamily: "Nunito_500Medium",
    color: COLORS.textMuted,
  },

  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    gap: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statHighlight: {
    borderColor: "rgba(22, 163, 74, 0.3)",
  },
  statWarning: {
    borderColor: "rgba(234, 179, 8, 0.3)",
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "Nunito_500Medium",
    color: COLORS.textMuted,
    textAlign: "center",
  },

  menuCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.backgroundInput,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 14,
    fontFamily: "Nunito_500Medium",
    color: COLORS.text,
  },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  badgeWrap: {
    backgroundColor: COLORS.primary,
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "Nunito_700Bold",
    color: COLORS.white,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(239, 68, 68, 0.07)",
    paddingVertical: 13,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.15)",
  },
  logoutText: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: COLORS.red,
  },
  version: {
    textAlign: "center",
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  pressed: { opacity: 0.75 },
});
