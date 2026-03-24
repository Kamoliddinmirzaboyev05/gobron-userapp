import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  ZoomIn,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/colors";
import { MOCK_FIELDS } from "@/src/mock/fields";
import { generateMockSlots, getNext3Days } from "@/src/mock/timeslots";
import { TimeSlotGrid } from "@/src/components/TimeSlotGrid";
import { useBookingStore } from "@/src/store/bookingStore";
import { Booking } from "@/src/mock/bookings";

type Step = 1 | 2 | 3;

function ProgressBar({ step }: { step: Step }) {
  return (
    <View style={pb.container}>
      {[1, 2, 3].map((s) => (
        <View
          key={s}
          style={[
            pb.bar,
            { backgroundColor: s <= step ? COLORS.primary : COLORS.border },
          ]}
        />
      ))}
    </View>
  );
}

const pb = StyleSheet.create({
  container: { flexDirection: "row", gap: 6, marginBottom: 20 },
  bar: { flex: 1, height: 3, borderRadius: 2 },
});

export default function BookingScreen() {
  const { fieldId } = useLocalSearchParams<{ fieldId: string }>();
  const insets = useSafeAreaInsets();
  const addBooking = useBookingStore((s) => s.addBooking);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const field = MOCK_FIELDS.find((f) => f.id === fieldId);
  const days = getNext3Days();

  const [step, setStep] = useState<Step>(1);
  const [selectedDay, setSelectedDay] = useState(days[0].value);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  if (!field) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Maydon topilmadi</Text>
      </View>
    );
  }

  const slots = generateMockSlots(field.id, selectedDay);

  const toggleSlot = (slotId: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slotId) ? prev.filter((s) => s !== slotId) : [...prev, slotId]
    );
  };

  const selectedSlotObjects = slots.filter((s) => selectedSlots.includes(s.id));
  const totalHours = selectedSlotObjects.length;
  const totalPrice = totalHours * field.pricePerHour;
  const dayLabel = days.find((d) => d.value === selectedDay)?.label ?? "";

  const timeRange =
    selectedSlotObjects.length > 0
      ? `${selectedSlotObjects[0].startTime} — ${selectedSlotObjects[selectedSlotObjects.length - 1].endTime}`
      : "";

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
        dateLabel: `${dayLabel}`,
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
    }, 1500);
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.topBar}>
        {step !== 3 && (
          <Pressable
            onPress={() => (step === 1 ? router.back() : setStep((s) => (s - 1) as Step))}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </Pressable>
        )}
        <Text style={styles.topTitle}>
          {step === 1 ? "Sana va vaqt" : step === 2 ? "Tasdiqlash" : "Muvaffaqiyat"}
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ProgressBar step={step} />

      {step === 1 && (
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
          <Text style={styles.fieldSmallName}>{field.name}</Text>

          <Text style={styles.sectionLabel}>Sana tanlang</Text>
          <View style={styles.dayRow}>
            {days.map((d) => (
              <Pressable
                key={d.value}
                onPress={() => {
                  setSelectedDay(d.value);
                  setSelectedSlots([]);
                }}
                style={[styles.dayPill, selectedDay === d.value && styles.dayPillActive]}
              >
                <Text
                  style={[styles.dayText, selectedDay === d.value && styles.dayTextActive]}
                >
                  {d.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Vaqt tanlang</Text>
          <TimeSlotGrid
            slots={slots}
            selectedSlots={selectedSlots}
            onToggle={toggleSlot}
          />

          <View style={{ height: 120 }} />
        </ScrollView>
      )}

      {step === 2 && (
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
          <View style={styles.confirmCard}>
            <Image source={{ uri: field.images[0] }} style={styles.confirmImage} />
            <View style={styles.confirmInfo}>
              <Text style={styles.confirmFieldName}>{field.name}</Text>
              <View style={styles.confirmRow}>
                <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
                <Text style={styles.confirmAddress}>{field.address}</Text>
              </View>
            </View>
          </View>

          <View style={styles.confirmDetails}>
            <View style={styles.confirmDetail}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
              <View style={styles.confirmDetailText}>
                <Text style={styles.confirmDetailLabel}>Sana</Text>
                <Text style={styles.confirmDetailValue}>{dayLabel}</Text>
              </View>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmDetail}>
              <Ionicons name="time-outline" size={16} color={COLORS.primary} />
              <View style={styles.confirmDetailText}>
                <Text style={styles.confirmDetailLabel}>Vaqt</Text>
                <Text style={styles.confirmDetailValue}>{timeRange}</Text>
              </View>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmDetail}>
              <Ionicons name="cash-outline" size={16} color={COLORS.primary} />
              <View style={styles.confirmDetailText}>
                <Text style={styles.confirmDetailLabel}>Jami narx</Text>
                <Text style={[styles.confirmDetailValue, styles.priceHighlight]}>
                  {totalPrice.toLocaleString("uz-UZ")} so'm
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.paymentSection}>
            <Text style={styles.sectionLabel}>To'lov turi</Text>
            <View style={styles.paymentOption}>
              <View style={styles.radioSelected}>
                <View style={styles.radioInner} />
              </View>
              <Ionicons name="cash-outline" size={18} color={COLORS.primary} />
              <Text style={styles.paymentText}>Naqd (joyida to'lanadi)</Text>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {step === 3 && (
        <Animated.View entering={FadeIn} style={styles.successContainer}>
          <Animated.View entering={ZoomIn.delay(100)} style={styles.checkCircle}>
            <Ionicons name="checkmark" size={48} color={COLORS.white} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300)} style={styles.successTexts}>
            <Text style={styles.successTitle}>So'rovingiz yuborildi!</Text>
            <View style={styles.pendingBanner}>
              <Ionicons name="time-outline" size={14} color={COLORS.yellow} />
              <Text style={styles.pendingText}>Admin tasdiqlashini kuting</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(450)} style={styles.successCard}>
            <View style={styles.confirmDetail}>
              <Ionicons name="business-outline" size={16} color={COLORS.primary} />
              <View style={styles.confirmDetailText}>
                <Text style={styles.confirmDetailLabel}>Maydon</Text>
                <Text style={styles.confirmDetailValue}>{field.name}</Text>
              </View>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmDetail}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
              <View style={styles.confirmDetailText}>
                <Text style={styles.confirmDetailLabel}>Sana va vaqt</Text>
                <Text style={styles.confirmDetailValue}>{dayLabel}, {timeRange}</Text>
              </View>
            </View>
            <View style={styles.confirmDivider} />
            <View style={styles.confirmDetail}>
              <Ionicons name="cash-outline" size={16} color={COLORS.primary} />
              <View style={styles.confirmDetailText}>
                <Text style={styles.confirmDetailLabel}>Jami</Text>
                <Text style={[styles.confirmDetailValue, styles.priceHighlight]}>
                  {totalPrice.toLocaleString("uz-UZ")} so'm
                </Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(600)} style={styles.successActions}>
            <Pressable
              onPress={() => router.push("/(tabs)/bookings")}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.primaryBtnText}>Bandliklarimga o'tish</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push("/(tabs)")}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryBtnText}>Bosh sahifaga qaytish</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      )}

      {step !== 3 && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          {step === 1 && (
            <>
              {selectedSlots.length > 0 && (
                <View style={styles.selectedInfo}>
                  <Text style={styles.selectedInfoText}>
                    {selectedSlots.length} soat tanlandi
                  </Text>
                  <Text style={styles.selectedInfoPrice}>
                    {totalPrice.toLocaleString("uz-UZ")} so'm
                  </Text>
                </View>
              )}
              <Pressable
                onPress={() => setStep(2)}
                disabled={selectedSlots.length === 0}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  selectedSlots.length === 0 && styles.btnDisabled,
                  pressed && selectedSlots.length > 0 && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Davom etish</Text>
              </Pressable>
            </>
          )}

          {step === 2 && (
            <Pressable
              onPress={handleConfirm}
              disabled={isLoading}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.primaryBtnText}>Band qilish</Text>
              )}
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background },
  notFoundText: { fontSize: 18, fontFamily: "Nunito_600SemiBold", color: COLORS.text },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.backgroundCard,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 17, fontFamily: "Nunito_700Bold", color: COLORS.text },

  scroll: { flex: 1 },

  fieldSmallName: {
    fontSize: 22,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 15,
    fontFamily: "Nunito_700Bold",
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 8,
  },
  dayRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  dayPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    backgroundColor: COLORS.backgroundCard,
  },
  dayPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayText: { fontSize: 13, fontFamily: "Nunito_600SemiBold", color: COLORS.textSecondary },
  dayTextActive: { color: COLORS.white },

  confirmCard: {
    flexDirection: "row",
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 16,
    gap: 12,
    padding: 12,
    alignItems: "center",
  },
  confirmImage: { width: 60, height: 60, borderRadius: 10 },
  confirmInfo: { flex: 1, gap: 4 },
  confirmFieldName: { fontSize: 16, fontFamily: "Nunito_700Bold", color: COLORS.text },
  confirmRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  confirmAddress: { fontSize: 12, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },

  confirmDetails: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 14,
    padding: 16,
    gap: 0,
    marginBottom: 16,
  },
  confirmDetail: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  confirmDetailText: { flex: 1 },
  confirmDetailLabel: { fontSize: 11, fontFamily: "Nunito_400Regular", color: COLORS.textMuted },
  confirmDetailValue: { fontSize: 15, fontFamily: "Nunito_600SemiBold", color: COLORS.text, marginTop: 1 },
  confirmDivider: { height: 1, backgroundColor: COLORS.border },
  priceHighlight: { color: COLORS.primary, fontFamily: "Nunito_800ExtraBold", fontSize: 18 },

  paymentSection: { gap: 8 },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  radioSelected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  paymentText: { fontSize: 14, fontFamily: "Nunito_500Medium", color: COLORS.text },

  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    gap: 10,
  },
  selectedInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  selectedInfoText: { fontSize: 14, fontFamily: "Nunito_500Medium", color: COLORS.textSecondary },
  selectedInfoPrice: { fontSize: 14, fontFamily: "Nunito_700Bold", color: COLORS.primary },

  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnText: { fontSize: 17, fontFamily: "Nunito_700Bold", color: COLORS.white },
  btnDisabled: { backgroundColor: COLORS.backgroundInput, opacity: 0.6 },
  secondaryBtn: { paddingVertical: 14, alignItems: "center" },
  secondaryBtnText: {
    fontSize: 15,
    fontFamily: "Nunito_500Medium",
    color: COLORS.textSecondary,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    paddingBottom: 40,
  },
  checkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  successTexts: { alignItems: "center", gap: 10 },
  successTitle: { fontSize: 26, fontFamily: "Nunito_800ExtraBold", color: COLORS.text },
  pendingBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(234, 179, 8, 0.12)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pendingText: { fontSize: 13, fontFamily: "Nunito_600SemiBold", color: COLORS.yellow },
  successCard: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 14,
    padding: 16,
    width: "100%",
    gap: 0,
  },
  successActions: { width: "100%", gap: 8 },
});
