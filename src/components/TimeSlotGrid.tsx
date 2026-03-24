import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/colors";
import { TimeSlot } from "@/src/mock/timeslots";

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selectedSlots: string[];
  onToggle: (slotId: string) => void;
}

export function TimeSlotGrid({ slots, selectedSlots, onToggle }: TimeSlotGridProps) {
  return (
    <View style={styles.grid}>
      {slots.map((slot) => {
        const isSelected = selectedSlots.includes(slot.id);
        const isDisabled = slot.isBooked || slot.isPast;

        return (
          <Pressable
            key={slot.id}
            onPress={() => !isDisabled && onToggle(slot.id)}
            style={[
              styles.slot,
              isSelected && styles.slotSelected,
              isDisabled && styles.slotDisabled,
            ]}
            disabled={isDisabled}
          >
            <Text
              style={[
                styles.slotText,
                isSelected && styles.slotTextSelected,
                isDisabled && styles.slotTextDisabled,
              ]}
            >
              {slot.startTime}
            </Text>
            {slot.isBooked && (
              <Text style={styles.slotSubText}>Band</Text>
            )}
            {slot.isPast && !slot.isBooked && (
              <Text style={styles.slotSubText}>O'tdi</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  slot: {
    width: "30%",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.backgroundCard,
  },
  slotSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  slotDisabled: {
    backgroundColor: COLORS.backgroundInput,
    borderColor: COLORS.backgroundInput,
    opacity: 0.5,
  },
  slotText: {
    fontSize: 13,
    fontFamily: "Nunito_700Bold",
    color: COLORS.text,
  },
  slotTextSelected: {
    color: COLORS.white,
  },
  slotTextDisabled: {
    color: COLORS.textMuted,
  },
  slotSubText: {
    fontSize: 9,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
    marginTop: 1,
  },
});
