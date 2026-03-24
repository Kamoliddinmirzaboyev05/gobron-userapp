import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS } from "@/constants/colors";
import { Booking, BookingStatus } from "@/src/mock/bookings";
import { useBookingStore } from "@/src/store/bookingStore";

const STATUS_CONFIG: Record<
  BookingStatus,
  { label: string; bg: string; text: string; icon: string }
> = {
  pending: {
    label: "Kutilmoqda",
    bg: "rgba(234, 179, 8, 0.15)",
    text: COLORS.yellow,
    icon: "time-outline",
  },
  confirmed: {
    label: "Tasdiqlangan",
    bg: "rgba(22, 163, 74, 0.15)",
    text: COLORS.primary,
    icon: "checkmark-circle-outline",
  },
  completed: {
    label: "Yakunlangan",
    bg: COLORS.backgroundInput,
    text: COLORS.textSecondary,
    icon: "checkmark-done-outline",
  },
  cancelled: {
    label: "Bekor qilingan",
    bg: "rgba(239, 68, 68, 0.15)",
    text: COLORS.red,
    icon: "close-circle-outline",
  },
};

export function BookingCard({ booking }: { booking: Booking }) {
  const cancelBooking = useBookingStore((s) => s.cancelBooking);
  const cfg = STATUS_CONFIG[booking.status];

  const handleCall = () => {
    if (booking.fieldPhone) {
      Linking.openURL(`tel:${booking.fieldPhone}`);
    }
  };

  const handleCancel = () => {
    Alert.alert("Bekor qilish", "Bandlikni bekor qilmoqchimisiz?", [
      { text: "Yo'q", style: "cancel" },
      {
        text: "Ha, bekor qilish",
        style: "destructive",
        onPress: () => cancelBooking(booking.id),
      },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Image source={{ uri: booking.fieldImage }} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.fieldName} numberOfLines={1}>{booking.fieldName}</Text>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
            <Text style={styles.address} numberOfLines={1}>{booking.fieldAddress}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
            <Ionicons name={cfg.icon as any} size={12} color={cfg.text} />
            <Text style={[styles.statusText, { color: cfg.text }]}>{cfg.label}</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.detailText}>{booking.dateLabel}</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.detailText}>{booking.startTime} — {booking.endTime}</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="cash-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.detailText}>{booking.totalPrice.toLocaleString("uz-UZ")} so'm</Text>
        </View>
      </View>

      {booking.status === "pending" && (
        <View style={styles.pendingBanner}>
          <Ionicons name="information-circle-outline" size={14} color={COLORS.yellow} />
          <Text style={styles.pendingText}>Admin tasdiqlashini kuting...</Text>
        </View>
      )}

      {(booking.status === "pending" || booking.status === "confirmed") && (
        <View style={styles.actions}>
          {booking.status === "confirmed" && booking.fieldPhone && (
            <Pressable
              onPress={handleCall}
              style={({ pressed }) => [styles.callBtn, pressed && styles.pressed]}
            >
              <Ionicons name="call-outline" size={14} color={COLORS.primary} />
              <Text style={styles.callBtnText}>Qo'ng'iroq</Text>
            </Pressable>
          )}
          {booking.status === "pending" && (
            <Pressable
              onPress={handleCancel}
              style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}
            >
              <Text style={styles.cancelBtnText}>Bekor qilish</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 14,
    marginBottom: 10,
    overflow: "hidden",
  },
  top: {
    flexDirection: "row",
    padding: 12,
    gap: 10,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  fieldName: {
    fontSize: 15,
    fontFamily: "Nunito_700Bold",
    color: COLORS.text,
  },
  address: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
    marginLeft: 2,
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
  details: {
    padding: 12,
    gap: 6,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    fontFamily: "Nunito_500Medium",
    color: COLORS.textSecondary,
  },
  pendingBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(234, 179, 8, 0.08)",
    marginHorizontal: 12,
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 12,
    fontFamily: "Nunito_500Medium",
    color: COLORS.yellow,
  },
  actions: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    flexDirection: "row",
    gap: 8,
  },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  callBtnText: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.primary,
  },
  cancelBtn: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  cancelBtnText: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.red,
  },
  pressed: { opacity: 0.8 },
});
