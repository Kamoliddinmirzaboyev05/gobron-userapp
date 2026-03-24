import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS } from "@/constants/colors";
import { Field } from "@/src/mock/fields";
import { useFavoritesStore } from "@/src/store/favoritesStore";

const { width } = Dimensions.get("window");
const GRID_CARD_WIDTH = (width - 20 * 2 - 10) / 2;

function formatPrice(price: number) {
  return (price / 1000).toFixed(0) + "K";
}

interface FieldCardProps {
  field: Field;
  variant?: "featured" | "list" | "grid";
  distanceLabel?: string;
}

export function FieldCard({ field, variant = "list", distanceLabel }: FieldCardProps) {
  const isFavorite = useFavoritesStore((s) => s.isFavorite(field.id));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const handlePress = () => {
    router.push({ pathname: "/field/[id]", params: { id: field.id } });
  };

  const handleFavorite = (e: any) => {
    e.stopPropagation?.();
    toggleFavorite(field.id);
  };

  if (variant === "grid") {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [styles.gridCard, pressed && styles.pressed]}
      >
        <View style={styles.gridImageWrap}>
          <Image source={{ uri: field.images[0] }} style={styles.gridImage} />
          <View style={styles.gridGradient} />
          <Pressable onPress={handleFavorite} style={styles.gridHeart} hitSlop={10}>
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={16}
              color={isFavorite ? COLORS.red : COLORS.white}
            />
          </Pressable>
          {field.isAvailableNow && (
            <View style={styles.gridAvailDot} />
          )}
        </View>
        <View style={styles.gridContent}>
          <Text style={styles.gridName} numberOfLines={1}>{field.name}</Text>
          <View style={styles.gridMeta}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={10} color={COLORS.yellow} />
              <Text style={styles.ratingText}>{field.rating}</Text>
            </View>
            <Text style={styles.gridPrice}>{formatPrice(field.pricePerHour)}/soat</Text>
          </View>
          <View style={styles.gridAddr}>
            <Ionicons name="location-outline" size={10} color={COLORS.textMuted} />
            <Text style={styles.gridAddrText} numberOfLines={1}>{field.address}</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  if (variant === "featured") {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [styles.featured, pressed && styles.featuredPressed]}
      >
        <Image source={{ uri: field.images[0] }} style={styles.featuredImage} />
        <View style={styles.featuredGradient} />

        <Pressable onPress={handleFavorite} style={styles.featuredHeart} hitSlop={10}>
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={16}
            color={isFavorite ? COLORS.red : COLORS.white}
          />
        </Pressable>

        <View style={styles.featuredTopRight}>
          <View
            style={[
              styles.availChip,
              { backgroundColor: field.isAvailableNow ? COLORS.primary : "rgba(0,0,0,0.55)" },
            ]}
          >
            <View
              style={[
                styles.availDot,
                { backgroundColor: field.isAvailableNow ? "#fff" : COLORS.textMuted },
              ]}
            />
            <Text style={styles.availChipText}>
              {field.isAvailableNow ? "Bo'sh" : "Band"}
            </Text>
          </View>
        </View>

        <View style={styles.featuredContent}>
          <Text style={styles.featuredName} numberOfLines={1}>{field.name}</Text>
          <View style={styles.featuredMeta}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={11} color={COLORS.yellow} />
              <Text style={styles.ratingText}>{field.rating}</Text>
              <Text style={styles.reviewText}>({field.reviewCount})</Text>
            </View>
            <View style={styles.priceBadge}>
              <Text style={styles.priceText}>{formatPrice(field.pricePerHour)}</Text>
              <Text style={styles.priceUnit}>/soat</Text>
            </View>
          </View>
          <View style={styles.featuredAddr}>
            <Ionicons name="location-outline" size={11} color="rgba(255,255,255,0.55)" />
            <Text style={styles.featuredAddrText} numberOfLines={1}>{field.address}</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [styles.listCard, pressed && styles.listCardPressed]}
    >
      <View style={styles.listImageWrap}>
        <Image source={{ uri: field.images[0] }} style={styles.listImage} />
        {field.isAvailableNow && <View style={styles.availIndicator} />}
      </View>

      <View style={styles.listContent}>
        <View style={styles.listTop}>
          <Text style={styles.listName} numberOfLines={1}>{field.name}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={11} color={COLORS.yellow} />
            <Text style={styles.ratingText}>{field.rating}</Text>
          </View>
        </View>

        <View style={styles.listAddr}>
          <Ionicons name="location-outline" size={11} color={COLORS.textMuted} />
          <Text style={styles.listAddrText} numberOfLines={1}>{field.address}</Text>
          {distanceLabel && (
            <View style={styles.distanceBadge}>
              <Ionicons name="navigate" size={9} color={COLORS.primary} />
              <Text style={styles.distanceText}>{distanceLabel}</Text>
            </View>
          )}
        </View>

        <View style={styles.listAmenities}>
          {field.amenities.slice(0, 3).map((a) => (
            <View key={a} style={styles.amenityChip}>
              <Text style={styles.amenityText}>{a}</Text>
            </View>
          ))}
          {field.amenities.length > 3 && (
            <View style={styles.amenityChip}>
              <Text style={styles.amenityText}>+{field.amenities.length - 3}</Text>
            </View>
          )}
        </View>

        <View style={styles.listBottom}>
          <Text style={styles.listPrice}>{(field.pricePerHour / 1000).toFixed(0)} ming</Text>
          <Text style={styles.listPriceUnit}> so'm/soat</Text>
        </View>
      </View>

      <Pressable onPress={handleFavorite} style={styles.listHeart} hitSlop={12}>
        <Ionicons
          name={isFavorite ? "heart" : "heart-outline"}
          size={18}
          color={isFavorite ? COLORS.red : COLORS.textMuted}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  featuredPressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  listCardPressed: { opacity: 0.88 },

  gridCard: {
    width: GRID_CARD_WIDTH,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  gridImageWrap: { position: "relative" },
  gridImage: { width: "100%", height: 120 },
  gridGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  gridHeart: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  gridAvailDot: {
    position: "absolute",
    bottom: 8,
    left: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.3)",
  },
  gridContent: { padding: 10, gap: 3 },
  gridName: {
    fontSize: 13,
    fontFamily: "Nunito_700Bold",
    color: COLORS.text,
    letterSpacing: -0.1,
  },
  gridMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  gridPrice: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    color: COLORS.primary,
  },
  gridAddr: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  gridAddrText: {
    fontSize: 10,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
    flex: 1,
  },

  featured: {
    width: 240,
    height: 200,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: COLORS.backgroundCard,
    marginRight: 10,
  },
  featuredImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  featuredGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  featuredHeart: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredTopRight: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  availChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  availDot: { width: 5, height: 5, borderRadius: 2.5 },
  availChipText: { fontSize: 11, fontFamily: "Nunito_700Bold", color: COLORS.white },
  featuredContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    gap: 4,
  },
  featuredName: {
    fontSize: 16,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.white,
    letterSpacing: -0.2,
  },
  featuredMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  featuredAddr: { flexDirection: "row", alignItems: "center", gap: 3 },
  featuredAddrText: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    color: "rgba(255,255,255,0.6)",
    flex: 1,
  },
  priceBadge: { flexDirection: "row", alignItems: "baseline", gap: 1 },
  priceText: { fontSize: 13, fontFamily: "Nunito_800ExtraBold", color: COLORS.white },
  priceUnit: {
    fontSize: 10,
    fontFamily: "Nunito_400Regular",
    color: "rgba(255,255,255,0.65)",
  },

  listCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  listImageWrap: { position: "relative" },
  listImage: { width: 86, height: 92 },
  availIndicator: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: COLORS.backgroundCard,
  },
  listContent: { flex: 1, padding: 11, gap: 3 },
  listTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listName: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: COLORS.text,
    flex: 1,
    marginRight: 6,
    letterSpacing: -0.1,
  },
  listAddr: { flexDirection: "row", alignItems: "center", gap: 3 },
  listAddrText: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
    flex: 1,
  },
  distanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(22, 163, 74, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  distanceText: { fontSize: 10, fontFamily: "Nunito_700Bold", color: COLORS.primary },
  listAmenities: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 2 },
  amenityChip: {
    backgroundColor: COLORS.backgroundInput,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  amenityText: { fontSize: 10, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
  listBottom: { flexDirection: "row", alignItems: "baseline", gap: 2, marginTop: 2 },
  listPrice: { fontSize: 14, fontFamily: "Nunito_800ExtraBold", color: COLORS.primary },
  listPriceUnit: { fontSize: 10, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
  listHeart: { paddingHorizontal: 12 },

  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 12, fontFamily: "Nunito_700Bold", color: COLORS.text },
  reviewText: { fontSize: 10, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
});
