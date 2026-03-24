import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/constants/colors";
import { useAuthStore } from "@/src/store/authStore";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
type Mode = "login" | "register";

function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  autoCapitalize,
  icon,
  error,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  secureTextEntry?: boolean;
  autoCapitalize?: "none" | "words" | "sentences";
  icon: React.ComponentProps<typeof Ionicons>["name"];
  error?: string;
}) {
  const [showPass, setShowPass] = useState(false);

  return (
    <View style={inputStyles.wrap}>
      <Text style={inputStyles.label}>{label}</Text>
      <View style={[inputStyles.row, !!error && inputStyles.rowError]}>
        <View style={inputStyles.iconWrap}>
          <Ionicons name={icon} size={16} color={COLORS.textMuted} />
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={secureTextEntry && !showPass}
          autoCapitalize={autoCapitalize ?? "none"}
          autoCorrect={false}
          style={inputStyles.input}
        />
        {secureTextEntry && (
          <Pressable onPress={() => setShowPass(!showPass)} style={inputStyles.eyeBtn}>
            <Ionicons
              name={showPass ? "eye-off-outline" : "eye-outline"}
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={inputStyles.errorText}>{error}</Text>}
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrap: { gap: 7 },
  label: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.textSecondary,
    marginLeft: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.backgroundInput,
    borderRadius: 12,
    overflow: "hidden",
  },
  rowError: {
    backgroundColor: "rgba(239, 68, 68, 0.07)",
  },
  iconWrap: {
    width: 44,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: COLORS.text,
  },
  eyeBtn: {
    width: 44,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 11,
    fontFamily: "Nunito_400Regular",
    color: COLORS.red,
    marginLeft: 2,
  },
});

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const loginWithCredentials = useAuthStore((s) => s.loginWithCredentials);
  const registerUser = useAuthStore((s) => s.registerUser);

  const [mode, setMode] = useState<Mode>("login");
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    fullName?: string;
    username?: string;
    password?: string;
  }>({});

  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    const direction = m === "register" ? 1 : -1;

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 24 * direction, duration: 120, useNativeDriver: true }),
    ]).start(() => {
      setMode(m);
      setGlobalError("");
      setErrors({});
      setFullName("");
      setUsername("");
      setPassword("");
      slideAnim.setValue(-24 * direction);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    });
  };

  const validate = () => {
    const newErrors: typeof errors = {};
    if (mode === "register" && !fullName.trim()) {
      newErrors.fullName = "Ism va familiyani kiriting";
    }
    if (!username.trim()) {
      newErrors.username = "Loginni kiriting";
    }
    if (!password.trim()) {
      newErrors.password = "Parolni kiriting";
    } else if (mode === "register" && password.length < 6) {
      newErrors.password = "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setGlobalError("");
    setIsLoading(true);
    setTimeout(() => {
      const result =
        mode === "login"
          ? loginWithCredentials(username, password)
          : registerUser(fullName, username, password);
      if (result.success) {
        router.replace("/(tabs)");
      } else {
        setGlobalError(result.error ?? "Xatolik yuz berdi");
        setIsLoading(false);
      }
    }, 700);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>G</Text>
          </View>
          <Text style={styles.appName}>GoBron</Text>
          <View style={styles.badge}>
            <Ionicons name="football-outline" size={12} color={COLORS.primary} />
            <Text style={styles.badgeText}>O'zbekiston #1 Booking</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.tabRow}>
            <Pressable
              onPress={() => switchMode("login")}
              style={[styles.tab, mode === "login" && styles.tabActive]}
            >
              <Text style={[styles.tabText, mode === "login" && styles.tabTextActive]}>
                Kirish
              </Text>
            </Pressable>
            <Pressable
              onPress={() => switchMode("register")}
              style={[styles.tab, mode === "register" && styles.tabActive]}
            >
              <Text style={[styles.tabText, mode === "register" && styles.tabTextActive]}>
                Ro'yxatdan o'tish
              </Text>
            </Pressable>
          </View>

          <Animated.View
            style={[
              styles.fields,
              { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
            ]}
          >
            {mode === "register" && (
              <InputField
                label="Ism va familiya"
                placeholder="Jasur Toshmatov"
                value={fullName}
                onChangeText={(v) => {
                  setFullName(v);
                  setErrors((e) => ({ ...e, fullName: "" }));
                  setGlobalError("");
                }}
                autoCapitalize="words"
                icon="person-outline"
                error={errors.fullName}
              />
            )}

            <InputField
              label="Login"
              placeholder="jasur_98"
              value={username}
              onChangeText={(v) => {
                setUsername(v);
                setErrors((e) => ({ ...e, username: "" }));
                setGlobalError("");
              }}
              icon="at-outline"
              error={errors.username}
            />

            <InputField
              label="Parol"
              placeholder={mode === "register" ? "Kamida 6 ta belgi" : "Parolingizni kiriting"}
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setErrors((e) => ({ ...e, password: "" }));
                setGlobalError("");
              }}
              secureTextEntry
              icon="lock-closed-outline"
              error={errors.password}
            />

            {!!globalError && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={15} color={COLORS.red} />
                <Text style={styles.errorBannerText}>{globalError}</Text>
              </View>
            )}

            {mode === "login" && !globalError && (
              <Text style={styles.hintText}>
                Demo: <Text style={styles.hintBold}>jasur</Text> / <Text style={styles.hintBold}>123456</Text>
              </Text>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && styles.pressed,
                isLoading && styles.submitBtnLoading,
              ]}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>
                    {mode === "login" ? "Kirish" : "Ro'yxatdan o'tish"}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
                </>
              )}
            </Pressable>
          </Animated.View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {mode === "login" ? "Akkauntingiz yo'qmi?" : "Akkauntingiz bormi?"}
          </Text>
          <Pressable onPress={() => switchMode(mode === "login" ? "register" : "login")}>
            <Text style={styles.footerLink}>
              {mode === "login" ? "Ro'yxatdan o'ting" : "Kiring"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: {
    paddingHorizontal: 22,
    gap: 24,
    flexGrow: 1,
    justifyContent: "center",
  },

  logoSection: { alignItems: "center", gap: 8 },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 34,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.white,
  },
  appName: {
    fontSize: 22,
    fontFamily: "Nunito_800ExtraBold",
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.backgroundCard,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.textSecondary,
  },

  card: {
    backgroundColor: COLORS.backgroundCard,
    borderRadius: 20,
    padding: 20,
    gap: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  tabRow: {
    flexDirection: "row",
    backgroundColor: COLORS.backgroundInput,
    borderRadius: 10,
    padding: 3,
    gap: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: "center",
  },
  tabActive: { backgroundColor: COLORS.background },
  tabText: {
    fontSize: 13,
    fontFamily: "Nunito_600SemiBold",
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.text,
    fontFamily: "Nunito_700Bold",
  },

  fields: { gap: 14, overflow: "hidden" },

  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorBannerText: {
    fontSize: 13,
    fontFamily: "Nunito_400Regular",
    color: COLORS.red,
    flex: 1,
  },

  hintText: {
    fontSize: 12,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: -2,
  },
  hintBold: {
    fontFamily: "Nunito_700Bold",
    color: COLORS.textSecondary,
  },

  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  submitBtnLoading: { opacity: 0.8 },
  submitBtnText: {
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
    color: COLORS.white,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  footerText: {
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontSize: 14,
    fontFamily: "Nunito_700Bold",
    color: COLORS.primary,
  },
});
