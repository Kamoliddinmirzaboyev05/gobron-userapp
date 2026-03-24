import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/colors";
import { MOCK_FIELDS } from "@/src/mock/fields";
import { getFieldReviews } from "@/src/mock/reviews";
import { generateMockSlots, getNext7Days } from "@/src/mock/timeslots";
import { useFavoritesStore } from "@/src/store/favoritesStore";
import { useBookingStore } from "@/src/store/bookingStore";
import { Booking } from "@/src/mock/bookings";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const AMENITY_ICONS: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  "Duş": "water-outline",
  "Kiyinish xonasi": "shirt-outline",
  "Tekin parking": "car-outline",
  "Chiroqlar": "flashlight-outline",
  "Kafe": "cafe-outline",
  "Video monitoring": "videocam-outline",
};

function StarRow({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Ionicons
          key={s}
          name={s <= rating ? "star" : "star-outline"}
          size={12}
          color={s <= rating ? COLORS.yellow : COLORS.textMuted}
        />
      ))}
    </View>
  );
}

function BookingModal({
  visible,
  field,
  onClose,
}: {
  visible: boolean;
  field: NonNullable<ReturnType<typeof MOCK_FIELDS.find>>;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const addBooking = useBookingStore((s) => s.addBooking);
  const slideY = useRef(new Animated.Value(700)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  const days = getNext7Days();
  const [selectedDay, setSelectedDay] = useState(days[0].value);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setStep(1);
      setSelectedSlots([]);
      setSelectedDay(days[0].value);
      Animated.parallel([
        Animated.spring(slideY, { toValue: 0, useNativeDriver: true, damping: 20, stiffness: 150 }),
        Animated.timing(backdropOpacity, { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideY, { toValue: 700, duration: 260, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const slots = generateMockSlots(field.id, selectedDay);
  const selectedSlotObjects = slots.filter((s) => selectedSlots.includes(s.id));
  const totalHours = selectedSlotObjects.length;
  const totalPrice = totalHours * field.pricePerHour;
  const dayLabel = days.find((d) => d.value === selectedDay)?.label ?? "";
  const timeRange =
    selectedSlotObjects.length > 0
      ? `${selectedSlotObjects[0].startTime}–${selectedSlotObjects[selectedSlotObjects.length - 1].endTime}`
      : "";

  const toggleSlot = (slotId: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slotId) ? prev.filter((s) => s !== slotId) : [...prev, slotId]
    );
  };

  const handleConfirm = () => {
    setIsLoading(true);
    setTimeout(() => {
      const newBooking: Booking = {
        id: `booking-${Date.now()}`,
        fieldId: field.id,
        fieldName: field.name,
        fieldAddress: field.address,
        fieldImage: field.images[0],
        date: selectedDay,
        dateLabel: dayLabel,
        startTime: selectedSlotObjects[0]?.startTime ?? "",
        endTime: selectedSlotObjects[selectedSlotObjects.length - 1]?.endTime ?? "",
        pricePerHour: field.pricePerHour,
        totalPrice,
        status: "pending",
        bookedAt: new Date().toISOString(),
        paymentMethod: "naqd",
        fieldPhone: field.phone,
      };
      addBooking(newBooking);
      setIsLoading(false);
      setStep(3);
    }, 1400);
  };

  return (
    <Modal transparent visible={visible} onRequestClose={onClose} animationType="none">
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={step !== 3 ? onClose : undefined} />
      </Animated.View>

      <Animated.View
        style={[
          styles.modalSheet,
          { transform: [{ translateY: slideY }], paddingBottom: insets.bottom + 16 },
        ]}
      >
        <View style={styles.modalHandle} />

        {step === 3 ? (
          <View style={styles.successBody}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={40} color={COLORS.white} />
            </View>
            <Text style={styles.successTitle}>Band qilindi!</Text>
            <Text style={styles.successSub}>Admin tasdiqlashini kuting</Text>

            <View style={styles.successCard}>
              <View style={styles.successRow}>
                <Ionicons name="business-outline" size={15} color={COLORS.primary} />
                <Text style={styles.successRowLabel}>Maydon</Text>
                <Text style={styles.successRowValue}>{field.name}</Text>
              </View>
              <View style={styles.successDivider} />
              <View style={styles.successRow}>
                <Ionicons name="calendar-outline" size={15} color={COLORS.primary} />
                <Text style={styles.successRowLabel}>Sana</Text>
                <Text style={styles.successRowValue}>{dayLabel}</Text>
              </View>
              <View style={styles.successDivider} />
              <View style={styles.successRow}>
                <Ionicons name="time-outline" size={15} color={COLORS.primary} />
                <Text style={styles.successRowLabel}>Vaqt</Text>
                <Text style={styles.successRowValue}>{timeRange}</Text>
              </View>
              <View style={styles.successDivider} />
              <View style={styles.successRow}>
                <Ionicons name="cash-outline" size={15} color={COLORS.primary} />
                <Text style={styles.successRowLabel}>Jami</Text>
                <Text style={[styles.successRowValue, { color: COLORS.primary }]}>
                  {totalPrice.toLocaleString("uz-UZ")} so'm
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => { onClose(); router.push("/(tabs)/bookings"); }}
              style={({ pressed }) => [styles.modalPrimaryBtn, pressed && styles.pressedBtn]}
            >
              <Text style={styles.modalPrimaryBtnText}>Bandliklarimga o'tish</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.modalSecondaryBtn}>
              <Text style={styles.modalSecondaryBtnText}>Yopish</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {step === 1 ? "Vaqt tanlang" : "Tasdiqlash"}
                </Text>
                <Text style={styles.modalSub}>{field.name}</Text>
              </View>
              <Pressable onPress={onClose} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={18} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.progressRow}>
              {[1, 2].map((s) => (
                <View
                  key={s}
                  style={[
                    styles.progressBar,
                    { backgroundColor: s <= step ? COLORS.primary : COLORS.border },
                  ]}
                />
              ))}
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.modalScroll}
              keyboardShouldPersistTaps="handled"
            >
              {step === 1 && (
                <>
                  <Text style={styles.stepLabel}>Sana</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
                    <View style={styles.dayRow}>
                      {days.map((d) => (
                        <Pressable
                          key={d.value}
                          onPress={() => { setSelectedDay(d.value); setSelectedSlots([]); }}
                          style={[styles.dayPill, selectedDay === d.value && styles.dayPillActive]}
                        >
                          <Text style={[styles.dayText, selectedDay === d.value && styles.dayTextActive]}>
                            {d.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>

                  <Text style={styles.stepLabel}>Vaqt</Text>
                  <View style={styles.slotsGrid}>
                    {slots.map((slot) => {
                      const isSelected = selectedSlots.includes(slot.id);
                      const isDisabled = slot.isBooked || slot.isPast;
                      return (
                        <Pressable
                          key={slot.id}
                          onPress={() => !isDisabled && toggleSlot(slot.id)}
                          style={[
                            styles.slotCell,
                            isSelected && styles.slotSelected,
                            isDisabled && styles.slotDisabled,
                          ]}
                        >
                          <Text
                            style={[
                              styles.slotText,
                              isSelected && styles.slotTextSelected,
                              isDisabled && styles.slotTextDisabled,
                            ]}
                          >
                            {slot.startTime}–{slot.endTime}
                          </Text>
                          {slot.isBooked && (
                            <Text style={styles.slotBadge}>band</Text>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}

              {step === 2 && (
                <View style={styles.confirmBody}>
                  <View style={styles.confirmCard}>
                    <View style={styles.confirmRow}>
                      <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
                      <View style={styles.confirmInfo}>
                        <Text style={styles.confirmLabel}>Sana</Text>
                        <Text style={styles.confirmValue}>{dayLabel}</Text>
                      </View>
                    </View>
                    <View style={styles.confirmDivider} />
                    <View style={styles.confirmRow}>
                      <Ionicons name="time-outline" size={16} color={COLORS.primary} />
                      <View style={styles.confirmInfo}>
                        <Text style={styles.confirmLabel}>Vaqt</Text>
                        <Text style={styles.confirmValue}>{timeRange}</Text>
                      </View>
                    </View>
                    <View style={styles.confirmDivider} />
                    <View style={styles.confirmRow}>
                      <Ionicons name="hourglass-outline" size={16} color={COLORS.primary} />
                      <View style={styles.confirmInfo}>
                        <Text style={styles.confirmLabel}>Davomiyligi</Text>
                        <Text style={styles.confirmValue}>{totalHours} soat</Text>
                      </View>
                    </View>
                    <View style={styles.confirmDivider} />
                    <View style={styles.confirmRow}>
                      <Ionicons name="cash-outline" size={16} color={COLORS.primary} />
                      <View style={styles.confirmInfo}>
                        <Text style={styles.confirmLabel}>Jami to'lov</Text>
                        <Text style={[styles.confirmValue, styles.priceHighlight]}>
                          {totalPrice.toLocaleString("uz-UZ")} so'm
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.payRow}>
                    <View style={styles.radioSelected}>
                      <View style={styles.radioInner} />
                    </View>
                    <Ionicons name="cash-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.payText}>Naqd to'lov (joyida)</Text>
                  </View>
                </View>
              )}

              <View style={{ height: 20 }} />
            </ScrollView>

            <View style={styles.modalFooter}>
              {step === 1 && selectedSlots.length > 0 && (
                <View style={styles.selectedInfo}>
                  <Text style={styles.selectedInfoText}>{totalHours} soat · {timeRange}</Text>
                  <Text style={styles.selectedInfoPrice}>{totalPrice.toLocaleString("uz-UZ")} so'm</Text>
                </View>
              )}
              {step === 2 && (
                <Pressable
                  onPress={() => setStep(1)}
                  style={styles.backStepBtn}
                >
                  <Ionicons name="arrow-back" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.backStepText}>Ortga</Text>
                </Pressable>
              )}
              <Pressable
                onPress={() => step === 1 ? setStep(2) : handleConfirm()}
                disabled={step === 1 ? selectedSlots.length === 0 : isLoading}
                style={({ pressed }) => [
                  styles.modalPrimaryBtn,
                  (step === 1 && selectedSlots.length === 0) && styles.btnDisabled,
                  pressed && styles.pressedBtn,
                ]}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.modalPrimaryBtnText}>
                    {step === 1 ? "Davom etish" : "Band qilish"}
                  </Text>
                )}
              </Pressable>
            </View>
          </>
        )}
      </Animated.View>
    </Modal>
  );
}

export default function FieldDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [imageIndex, setImageIndex] = useState(0);
  const [showBooking, setShowBooking] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const imageScrollRef = useRef<ScrollView>(null);
  const autoSlideRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isFavorite = useFavoritesStore((s) => s.isFavorite(id ?? ""));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const field = MOCK_FIELDS.find((f) => f.id === id);
  const reviews = field ? getFieldReviews(field.id) : [];

  const isWeb = Platform.OS === "web";
  const topInset = isWeb ? 67 : insets.top;

  useEffect(() => {
    if (!field || field.images.length < 2) return;
    autoSlideRef.current = setInterval(() => {
      setImageIndex((prev) => {
        const next = (prev + 1) % field.images.length;
        imageScrollRef.current?.scrollTo({ x: next * SCREEN_WIDTH, animated: true });
        return next;
      });
    }, 3500);
    return () => { if (autoSlideRef.current) clearInterval(autoSlideRef.current); };
  }, [field]);

  const openMap = () => {
    if (!field) return;
    const lat = field.lat;
    const lng = field.lng;
    const label = encodeURIComponent(field.name);
    const url =
      Platform.OS === "ios"
        ? `maps://?q=${label}&ll=${lat},${lng}`
        : Platform.OS === "android"
        ? `geo:${lat},${lng}?q=${label}`
        : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url);
  };

  if (!field) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Maydon topilmadi</Text>
        <Pressable onPress={() => router.back()} style={styles.notFoundBtn}>
          <Text style={styles.notFoundBtnText}>Orqaga</Text>
        </Pressable>
      </View>
    );
  }

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 2);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces>
        <View style={styles.imageContainer}>
          <ScrollView
            ref={imageScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setImageIndex(idx);
              if (autoSlideRef.current) clearInterval(autoSlideRef.current);
              autoSlideRef.current = setInterval(() => {
                setImageIndex((prev) => {
                  const next = (prev + 1) % field.images.length;
                  imageScrollRef.current?.scrollTo({ x: next * SCREEN_WIDTH, animated: true });
                  return next;
                });
              }, 3500);
            }}
          >
            {field.images.map((img, i) => (
              <Image key={i} source={{ uri: img }} style={[styles.image, { width: SCREEN_WIDTH }]} />
            ))}
          </ScrollView>

          <View style={[styles.imageTopBar, { top: topInset + 8 }]}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressedBtn]}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.white} />
            </Pressable>
            <View style={styles.imageTopRight}>
              <Pressable
                onPress={() => toggleFavorite(field.id)}
                style={({ pressed }) => [styles.circleBtn, pressed && styles.pressedBtn]}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={20}
                  color={isFavorite ? COLORS.red : COLORS.white}
                />
              </Pressable>
            </View>
          </View>

          {field.images.length > 1 && (
            <View style={styles.imageDots}>
              {field.images.map((_, i) => (
                <View key={i} style={[styles.dot, i === imageIndex && styles.dotActive]} />
              ))}
            </View>
          )}

          <View style={[styles.availChip, { backgroundColor: field.isAvailableNow ? COLORS.primary : "rgba(0,0,0,0.6)" }]}>
            <View style={[styles.availDot, { backgroundColor: field.isAvailableNow ? "#fff" : COLORS.textMuted }]} />
            <Text style={styles.availText}>{field.isAvailableNow ? "Bo'sh hozir" : "Band"}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.fieldName}>{field.name}</Text>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color={COLORS.yellow} />
              <Text style={styles.ratingText}>{field.rating}</Text>
              <Text style={styles.reviewCount}>({field.reviewCount})</Text>
            </View>
          </View>

          <Pressable onPress={openMap} style={styles.addressRow}>
            <Ionicons name="location-outline" size={13} color={COLORS.textMuted} />
            <Text style={styles.addressText}>{field.address}, {field.city}</Text>
            <View style={styles.mapLink}>
              <Ionicons name="map-outline" size={12} color={COLORS.primary} />
              <Text style={styles.mapLinkText}>Xaritada</Text>
            </View>
          </Pressable>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Narx</Text>
              <Text style={styles.statValue} numberOfLines={1}>
                {(field.pricePerHour / 1000).toFixed(0)}K
              </Text>
              <Text style={styles.statUnit}>so'm/soat</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>O'lcham</Text>
              <Text style={styles.statValue}>{field.size}</Text>
              <Text style={styles.statUnit}>format</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Vaqt</Text>
              <Text style={styles.statValue} numberOfLines={1}>{field.workingHours.open}</Text>
              <Text style={styles.statUnit}>dan {field.workingHours.close}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Qoplama</Text>
              <Text style={styles.statValue} numberOfLines={1}>Sun'iy</Text>
              <Text style={styles.statUnit}>o't</Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              onPress={openMap}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressedBtn]}
            >
              <Ionicons name="navigate-outline" size={18} color={COLORS.primary} />
              <Text style={styles.actionBtnText}>Xaritada ochish</Text>
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL(`tel:${field.phone}`)}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.pressedBtn]}
            >
              <Ionicons name="call-outline" size={18} color={COLORS.primary} />
              <Text style={styles.actionBtnText}>Qo'ng'iroq</Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Qulayliklar</Text>
            <View style={styles.amenities}>
              {field.amenities.map((a) => (
                <View key={a} style={styles.amenityChip}>
                  <Ionicons
                    name={AMENITY_ICONS[a] ?? "checkmark-circle-outline"}
                    size={13}
                    color={COLORS.primary}
                  />
                  <Text style={styles.amenityText}>{a}</Text>
                </View>
              ))}
            </View>
          </View>

          {reviews.length > 0 && (
            <View style={styles.section}>
              <View style={styles.reviewsHeader}>
                <Text style={styles.sectionTitle}>Sharhlar</Text>
                <View style={styles.reviewsRating}>
                  <Ionicons name="star" size={14} color={COLORS.yellow} />
                  <Text style={styles.reviewsRatingText}>{field.rating}</Text>
                  <Text style={styles.reviewsRatingCount}>· {field.reviewCount} ta sharh</Text>
                </View>
              </View>

              {visibleReviews.map((review) => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewTop}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewAvatarText}>{review.userInitials}</Text>
                    </View>
                    <View style={styles.reviewMeta}>
                      <Text style={styles.reviewName}>{review.userName}</Text>
                      <View style={styles.reviewMetaBottom}>
                        <StarRow rating={review.rating} />
                        <Text style={styles.reviewDate}>
                          {new Date(review.date).toLocaleDateString("uz-UZ", {
                            day: "numeric",
                            month: "short",
                          })}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                  <View style={styles.reviewFooter}>
                    <Ionicons name="thumbs-up-outline" size={13} color={COLORS.textMuted} />
                    <Text style={styles.reviewLikes}>{review.likes}</Text>
                  </View>
                </View>
              ))}

              {reviews.length > 2 && (
                <Pressable
                  onPress={() => setShowAllReviews(!showAllReviews)}
                  style={({ pressed }) => [styles.showMoreBtn, pressed && styles.pressedBtn]}
                >
                  <Text style={styles.showMoreText}>
                    {showAllReviews ? "Kamroq ko'rsatish" : `Yana ${reviews.length - 2} ta sharh`}
                  </Text>
                  <Ionicons
                    name={showAllReviews ? "chevron-up" : "chevron-down"}
                    size={14}
                    color={COLORS.primary}
                  />
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      <View style={[styles.stickyFooter, { paddingBottom: insets.bottom + 10 }]}>
        <Pressable
          onPress={() => setShowBooking(true)}
          style={({ pressed }) => [styles.bookBtn, pressed && styles.pressedBtn]}
        >
          <View>
            <Text style={styles.bookBtnText}>Band qilish</Text>
            <Text style={styles.bookBtnSub}>{field.workingHours.open} – {field.workingHours.close}</Text>
          </View>
          <View style={styles.bookBtnPrice}>
            <Text style={styles.bookBtnPriceValue}>
              {(field.pricePerHour / 1000).toFixed(0)}K so'm
            </Text>
            <Text style={styles.bookBtnPriceSub}>/soat</Text>
          </View>
        </Pressable>
      </View>

      <BookingModal
        visible={showBooking}
        field={field}
        onClose={() => setShowBooking(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  notFound: {
    flex: 1, alignItems: "center", justifyContent: "center",
    backgroundColor: COLORS.background, gap: 12,
  },
  notFoundText: { fontSize: 18, fontFamily: "Nunito_600SemiBold", color: COLORS.text },
  notFoundBtn: {
    backgroundColor: COLORS.primary, paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 10,
  },
  notFoundBtnText: { fontFamily: "Nunito_600SemiBold", color: COLORS.white },

  imageContainer: { position: "relative", height: 280 },
  image: { height: 280 },
  imageTopBar: {
    position: "absolute",
    left: 14,
    right: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 10,
  },
  imageTopRight: { flexDirection: "row", gap: 8 },
  circleBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.52)",
    alignItems: "center", justifyContent: "center",
  },
  imageDots: {
    position: "absolute", bottom: 12, left: 0, right: 0,
    flexDirection: "row", justifyContent: "center", gap: 5,
  },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "rgba(255,255,255,0.35)" },
  dotActive: { backgroundColor: COLORS.white, width: 16, borderRadius: 3 },
  availChip: {
    position: "absolute", bottom: 12, right: 14,
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
  },
  availDot: { width: 6, height: 6, borderRadius: 3 },
  availText: { fontSize: 11, fontFamily: "Nunito_600SemiBold", color: COLORS.white },

  content: { padding: 18, gap: 14 },
  titleRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-start", gap: 8,
  },
  fieldName: {
    fontSize: 22, fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text, flex: 1, letterSpacing: -0.3,
  },
  ratingBadge: {
    flexDirection: "row", alignItems: "center", gap: 3,
    backgroundColor: COLORS.backgroundCard, paddingHorizontal: 8,
    paddingVertical: 5, borderRadius: 8,
  },
  ratingText: { fontSize: 13, fontFamily: "Nunito_700Bold", color: COLORS.text },
  reviewCount: { fontSize: 11, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },

  addressRow: {
    flexDirection: "row", alignItems: "center", gap: 4,
  },
  addressText: {
    fontSize: 13, fontFamily: "Nunito_400Regular",
    color: COLORS.textSecondary, flex: 1,
  },
  mapLink: {
    flexDirection: "row", alignItems: "center", gap: 3,
  },
  mapLinkText: { fontSize: 12, fontFamily: "Nunito_600SemiBold", color: COLORS.primary },

  statsRow: { flexDirection: "row", gap: 8 },
  statCard: {
    flex: 1, backgroundColor: COLORS.backgroundCard,
    borderRadius: 10, padding: 10, alignItems: "center", gap: 1,
    borderWidth: 1, borderColor: COLORS.border,
  },
  statLabel: { fontSize: 10, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
  statValue: { fontSize: 15, fontFamily: "Nunito_800ExtraBold", color: COLORS.text },
  statUnit: { fontSize: 9, fontFamily: "Nunito_400Regular", color: COLORS.textMuted, textAlign: "center" },

  actionRow: { flexDirection: "row", gap: 10 },
  actionBtn: {
    flex: 1, flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 7,
    backgroundColor: COLORS.backgroundCard, borderRadius: 10,
    paddingVertical: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  actionBtnText: { fontSize: 13, fontFamily: "Nunito_600SemiBold", color: COLORS.primary },

  section: { gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Nunito_800ExtraBold", color: COLORS.text },
  amenities: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityChip: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: COLORS.backgroundCard, paddingHorizontal: 10,
    paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  amenityText: { fontSize: 12, fontFamily: "Nunito_500Medium", color: COLORS.textSecondary },

  reviewsHeader: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
  },
  reviewsRating: { flexDirection: "row", alignItems: "center", gap: 3 },
  reviewsRatingText: { fontSize: 13, fontFamily: "Nunito_700Bold", color: COLORS.text },
  reviewsRatingCount: { fontSize: 12, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },

  reviewCard: {
    backgroundColor: COLORS.backgroundCard, borderRadius: 12,
    padding: 12, gap: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  reviewTop: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  reviewAvatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.backgroundInput, alignItems: "center", justifyContent: "center",
  },
  reviewAvatarText: { fontSize: 12, fontFamily: "Nunito_700Bold", color: COLORS.textSecondary },
  reviewMeta: { flex: 1, gap: 4 },
  reviewName: { fontSize: 13, fontFamily: "Nunito_700Bold", color: COLORS.text },
  reviewMetaBottom: { flexDirection: "row", alignItems: "center", gap: 8 },
  reviewDate: { fontSize: 11, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
  reviewComment: { fontSize: 13, fontFamily: "Nunito_400Regular", color: COLORS.textSecondary, lineHeight: 19 },
  reviewFooter: { flexDirection: "row", alignItems: "center", gap: 5 },
  reviewLikes: { fontSize: 12, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },

  showMoreBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 5, paddingVertical: 10, borderRadius: 8,
    backgroundColor: COLORS.backgroundCard, borderWidth: 1, borderColor: COLORS.border,
  },
  showMoreText: { fontSize: 13, fontFamily: "Nunito_600SemiBold", color: COLORS.primary },

  stickyFooter: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.background, borderTopWidth: 1,
    borderTopColor: COLORS.border, paddingHorizontal: 18, paddingTop: 10,
  },
  bookBtn: {
    backgroundColor: COLORS.primary, borderRadius: 12,
    paddingVertical: 14, flexDirection: "row",
    justifyContent: "space-between", alignItems: "center", paddingHorizontal: 18,
  },
  bookBtnText: { fontSize: 16, fontFamily: "Nunito_700Bold", color: COLORS.white },
  bookBtnSub: { fontSize: 11, fontFamily: "Nunito_400Regular", color: "rgba(255,255,255,0.7)" },
  bookBtnPrice: { alignItems: "flex-end" },
  bookBtnPriceValue: { fontSize: 15, fontFamily: "Nunito_800ExtraBold", color: COLORS.white },
  bookBtnPriceSub: { fontSize: 10, fontFamily: "Nunito_400Regular", color: "rgba(255,255,255,0.7)" },

  pressedBtn: { opacity: 0.82, transform: [{ scale: 0.98 }] },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  modalSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.backgroundCard,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: "88%",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  modalHandle: {
    width: 38, height: 4, borderRadius: 2,
    backgroundColor: COLORS.border, alignSelf: "center", marginBottom: 16,
  },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-start", marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontFamily: "Nunito_800ExtraBold", color: COLORS.text },
  modalSub: { fontSize: 12, fontFamily: "Nunito_400Regular", color: COLORS.textMuted, marginTop: 2 },
  modalCloseBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.backgroundInput,
    alignItems: "center", justifyContent: "center",
  },
  progressRow: { flexDirection: "row", gap: 6, marginBottom: 18 },
  progressBar: { flex: 1, height: 3, borderRadius: 2 },

  modalScroll: { maxHeight: 420 },

  stepLabel: {
    fontSize: 13, fontFamily: "Nunito_700Bold",
    color: COLORS.textSecondary, marginBottom: 10,
  },
  dayScroll: { marginBottom: 14 },
  dayRow: { flexDirection: "row", gap: 8 },
  dayPill: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
    borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundInput,
  },
  dayPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayText: { fontSize: 12, fontFamily: "Nunito_600SemiBold", color: COLORS.textSecondary },
  dayTextActive: { color: COLORS.white },

  slotsGrid: {
    flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8,
  },
  slotCell: {
    paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8,
    borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.backgroundInput,
    alignItems: "center",
  },
  slotSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  slotDisabled: { backgroundColor: COLORS.background, borderColor: COLORS.border, opacity: 0.4 },
  slotText: { fontSize: 12, fontFamily: "Nunito_600SemiBold", color: COLORS.textSecondary },
  slotTextSelected: { color: COLORS.white },
  slotTextDisabled: { color: COLORS.textMuted },
  slotBadge: { fontSize: 9, fontFamily: "Nunito_400Regular", color: COLORS.textMuted, marginTop: 1 },

  confirmBody: { gap: 12 },
  confirmCard: {
    backgroundColor: COLORS.backgroundInput,
    borderRadius: 12, padding: 14, gap: 0,
  },
  confirmRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  confirmInfo: { flex: 1 },
  confirmLabel: { fontSize: 11, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
  confirmValue: { fontSize: 14, fontFamily: "Nunito_600SemiBold", color: COLORS.text, marginTop: 1 },
  confirmDivider: { height: 1, backgroundColor: COLORS.border },
  priceHighlight: { color: COLORS.primary, fontFamily: "Nunito_800ExtraBold", fontSize: 16 },

  payRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    backgroundColor: COLORS.backgroundInput, borderRadius: 10,
    padding: 12, borderWidth: 1.5, borderColor: COLORS.primary,
  },
  radioSelected: {
    width: 18, height: 18, borderRadius: 9,
    borderWidth: 2, borderColor: COLORS.primary,
    alignItems: "center", justifyContent: "center",
  },
  radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  payText: { fontSize: 13, fontFamily: "Nunito_500Medium", color: COLORS.text },

  modalFooter: { paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border, gap: 10 },
  selectedInfo: {
    flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 2,
  },
  selectedInfoText: { fontSize: 13, fontFamily: "Nunito_500Medium", color: COLORS.textSecondary },
  selectedInfoPrice: { fontSize: 13, fontFamily: "Nunito_700Bold", color: COLORS.primary },
  backStepBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  backStepText: { fontSize: 13, fontFamily: "Nunito_500Medium", color: COLORS.textSecondary },
  modalPrimaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: 12,
    paddingVertical: 15, alignItems: "center",
  },
  modalPrimaryBtnText: { fontSize: 16, fontFamily: "Nunito_700Bold", color: COLORS.white },
  modalSecondaryBtn: { paddingVertical: 10, alignItems: "center" },
  modalSecondaryBtnText: { fontSize: 14, fontFamily: "Nunito_500Medium", color: COLORS.textSecondary },
  btnDisabled: { backgroundColor: COLORS.backgroundInput, opacity: 0.5 },

  successBody: {
    alignItems: "center", gap: 16, paddingTop: 10, paddingBottom: 10,
  },
  checkCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center",
  },
  successTitle: { fontSize: 22, fontFamily: "Nunito_800ExtraBold", color: COLORS.text },
  successSub: { fontSize: 13, fontFamily: "Nunito_400Regular", color: COLORS.textSecondary, marginTop: -8 },
  successCard: {
    backgroundColor: COLORS.backgroundInput, borderRadius: 12,
    padding: 14, width: "100%", gap: 0,
  },
  successRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9 },
  successRowLabel: { fontSize: 12, fontFamily: "Nunito_400Regular", color: COLORS.textMuted, flex: 1 },
  successRowValue: { fontSize: 13, fontFamily: "Nunito_600SemiBold", color: COLORS.text },
  successDivider: { height: 1, backgroundColor: COLORS.border },
});
