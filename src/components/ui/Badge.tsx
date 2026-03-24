import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/colors";

type BadgeVariant = "success" | "warning" | "error" | "neutral" | "primary";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: "sm" | "md";
}

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: COLORS.primary, text: COLORS.white },
  warning: { bg: COLORS.yellow, text: COLORS.black },
  error: { bg: COLORS.red, text: COLORS.white },
  neutral: { bg: COLORS.backgroundInput, text: COLORS.textSecondary },
  primary: { bg: COLORS.primaryMuted, text: COLORS.primaryDark },
};

export function Badge({ label, variant = "neutral", size = "sm" }: BadgeProps) {
  const vs = VARIANT_STYLES[variant];
  return (
    <View style={[styles.badge, { backgroundColor: vs.bg }, size === "md" && styles.badgeMd]}>
      <Text style={[styles.text, { color: vs.text }, size === "md" && styles.textMd]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  badgeMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  text: {
    fontSize: 11,
    fontFamily: "Nunito_700Bold",
    letterSpacing: 0.2,
  },
  textMd: {
    fontSize: 13,
  },
});
