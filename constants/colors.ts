const GREEN = "#16A34A";
const GREEN_LIGHT = "#22C55E";
const GREEN_DARK = "#15803D";
const GREEN_MUTED = "#DCFCE7";

export const COLORS = {
  primary: GREEN,
  primaryLight: GREEN_LIGHT,
  primaryDark: GREEN_DARK,
  primaryMuted: GREEN_MUTED,

  background: "#0F0F0F",
  backgroundCard: "#1A1A1A",
  backgroundInput: "#252525",
  backgroundElevated: "#222222",

  text: "#FFFFFF",
  textSecondary: "#A3A3A3",
  textMuted: "#6B6B6B",
  textInverse: "#0F0F0F",

  border: "#2A2A2A",
  borderLight: "#333333",

  yellow: "#EAB308",
  yellowMuted: "#FEF9C3",
  red: "#EF4444",
  redMuted: "#FEE2E2",
  blue: "#2AABEE",
  blueDark: "#1A8CD8",

  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",

  telegramBlue: "#2AABEE",
  telegramBlueDark: "#229ED9",
};

export default {
  light: {
    text: COLORS.text,
    background: COLORS.background,
    tint: COLORS.primary,
    tabIconDefault: COLORS.textMuted,
    tabIconSelected: COLORS.primary,
  },
};
