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
import { FieldCard } from "@/src/components/FieldCard";
import { MOCK_FIELDS } from "@/src/mock/fields";
import { useAuthStore } from "@/src/store/authStore";

function AnimatedListItem({ children, index }: { children: React.ReactNode; index: number }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 340, delay: index * 70, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 340, delay: index * 70, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(headerY, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!user) {
    router.replace("/(auth)/login");
    return null;
  }

  const featuredFields = MOCK_FIELDS.filter((f) => f.isAvailableNow);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const gridPairs: typeof MOCK_FIELDS[] = [];
  for (let i = 0; i < MOCK_FIELDS.length; i += 2) {
    gridPairs.push(MOCK_FIELDS.slice(i, i + 2));
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <Animated.View
        style={[
          styles.header,
          { opacity: headerOpacity, transform: [{ translateY: headerY }] },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={styles.locationRow}>
            <Ionicons name="location-sharp" size={13} color={COLORS.primary} />
            <Text style={styles.locationText}>Toshkent</Text>
            <Ionicons name="chevron-down" size={11} color={COLORS.textMuted} />
          </View>
          <Text style={styles.greeting}>Salom, {user.firstName}</Text>
        </View>
        <View style={styles.avatarSmall}>
          <Text style={styles.avatarText}>
            {user.firstName[0]}{user.lastName[0]}
          </Text>
        </View>
      </Animated.View>

      <Animated.View style={{ opacity: headerOpacity }}>
        <Pressable
          style={styles.searchBar}
          onPress={() => router.push("/(tabs)/search")}
        >
          <View style={styles.searchIconWrap}>
            <Ionicons name="search-outline" size={15} color={COLORS.textMuted} />
          </View>
          <Text style={styles.searchPlaceholder}>Maydon yoki manzil qidiring...</Text>
          <View style={styles.searchRight}>
            <Ionicons name="options-outline" size={16} color={COLORS.textMuted} />
          </View>
        </Pressable>
      </Animated.View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tavsiya etilgan</Text>
            <Text style={styles.sectionCount}>{featuredFields.length} ta</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.featuredRow}>
              {featuredFields.map((f, i) => (
                <AnimatedListItem key={f.id} index={i}>
                  <FieldCard field={f} variant="featured" />
                </AnimatedListItem>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.dividerSection} />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Barcha maydonlar</Text>
            <Text style={styles.sectionCount}>{MOCK_FIELDS.length} ta</Text>
          </View>

          <View style={styles.gridContainer}>
            {MOCK_FIELDS.map((f, i) => (
              <AnimatedListItem key={f.id} index={i + featuredFields.length}>
                <FieldCard field={f} variant="grid" />
              </AnimatedListItem>
            ))}
          </View>
        </View>

        <View style={{ height: isWeb ? 34 : insets.bottom + 90 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerLeft: { gap: 1 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  locationText: {
    fontSize: 12,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.textMuted,
    letterSpacing: 0.3,
  },
  greeting: {
    fontSize: 24,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  avatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 13, fontFamily: "Nunito_800ExtraBold", color: COLORS.white },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 10,
    paddingLeft: 12,
    paddingRight: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: COLORS.backgroundInput,
    alignItems: "center",
    justifyContent: "center",
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
  },
  searchRight: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: COLORS.backgroundInput,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { flex: 1 },
  section: { paddingHorizontal: 20, marginBottom: 4 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: COLORS.textMuted,
    backgroundColor: COLORS.backgroundCard,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  featuredRow: { flexDirection: "row", paddingRight: 20 },
  dividerSection: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 20,
    marginVertical: 20,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
});
