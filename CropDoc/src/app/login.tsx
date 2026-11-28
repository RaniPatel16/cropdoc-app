/**
 * CropDoc - User Login Screen
 * 
 * This screen allows existing users to authenticate with their email and password.
 * 
 * Features:
 * 1. Form Validation (email presence and format, password requirement).
 * 2. Password Show/Hide toggle.
 * 3. Animated entrance transition.
 * 4. Calls AuthContext `login(email, password)` to store JWT token and redirect to Home Dashboard.
 */

import React, { useState, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

export default function LoginScreen() {
  // Navigation hook
  const router = useRouter();

  // Authentication and Multi-Language Contexts
  const { login } = useAuth();
  const { t } = useLanguage();

  // Screen responsiveness helper
  const { isDesktop, isTablet } = useResponsive();
  const isWide = isDesktop || isTablet;

  // Form input state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Status and error handling state
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Smooth entrance animation
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(contentSlide, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  /**
   * Simple client-side form validation
   */
  const validateForm = (): boolean => {
    setErrorMessage(null);

    // 1. Verify email is not empty
    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return false;
    }

    // 2. Validate email structure
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return false;
    }

    // 3. Verify password is entered
    if (!password) {
      setErrorMessage("Please enter your password.");
      return false;
    }

    return true;
  };

  /**
   * Handle user login submission
   */
  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await login(email.trim(), password);

      if (res.success) {
        // Login successful -> Redirect to the main application tabs
        router.replace("/(tabs)/home");
      } else {
        setErrorMessage(
          res.message || "Invalid email or password. Please try again."
        );
      }
    } catch (err: any) {
      setErrorMessage(
        err.message || "Login failed. Please check your network connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isWide && styles.scrollContentWide,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.card,
              isWide && styles.cardWide,
              {
                opacity: contentFade,
                transform: [{ translateY: contentSlide }],
              },
            ]}
          >
            {/* Top Back & Header */}
            <View style={styles.headerRow}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Text style={styles.backIcon}>‹</Text>
              </TouchableOpacity>
              <View style={styles.headerTextWrap}>
                <Text style={styles.screenTitle}>{t("login") || "Log In"}</Text>
                <Text style={styles.screenSubtitle}>Welcome back to CropDoc</Text>
              </View>
            </View>

            {/* Brand Logo Mini */}
            <View style={styles.brandBox}>
              <View style={styles.brandBadge}>
                <Text style={styles.brandEmoji}>🌱</Text>
              </View>
              <View>
                <Text style={styles.brandName}>CropDoc</Text>
                <Text style={styles.brandTag}>{t("aiDiagnosis") || "Precision Agronomy"}</Text>
              </View>
            </View>

            {/* Error Banner */}
            {errorMessage && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Form Fields */}
            <View style={styles.formContainer}>
              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("emailAddress") || "Email Address"}
                </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "email" && styles.inputWrapperFocused,
                  ]}
                >
                  <Text style={styles.inputIcon}>✉️</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="farmer@example.com"
                    placeholderTextColor={Palette.secondaryText}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("password") || "Password"}
                </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "password" && styles.inputWrapperFocused,
                  ]}
                >
                  <Text style={styles.inputIcon}>🔒</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter your password"
                    placeholderTextColor={Palette.secondaryText}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword(!showPassword)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.eyeBtnText}>
                      {showPassword ? "👁️" : "👁️‍🗨️"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.88}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={Palette.white} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {t("login") || "Log In"}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Switch to Signup */}
              <View style={styles.switchRow}>
                <Text style={styles.switchText}>
                  {t("dontHaveAccount") || "Don't have an account?"}
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/signup")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.switchLink}>
                    {" "}{t("signup") || "Create Account"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.appBackground,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing["4xl"],
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100%",
  },
  scrollContentWide: {
    paddingVertical: Spacing["4xl"],
  },
  card: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.elevated,
  },
  cardWide: {
    padding: Spacing["3xl"],
  },

  // Header
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.cardBackground,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
    ...Shadows.subtle,
  },
  backIcon: {
    fontSize: 26,
    color: Palette.darkGreen,
    fontWeight: "700",
    marginTop: -3,
  },
  headerTextWrap: {
    flex: 1,
  },
  screenTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: "900",
    color: Palette.darkGreen,
  },
  screenSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },

  // Brand mini
  brandBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.lightGreen,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  brandBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.white,
    alignItems: "center",
    justifyContent: "center",
  },
  brandEmoji: {
    fontSize: 18,
  },
  brandName: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  brandTag: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },

  // Error Banner
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FDF2F2",
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: "#FAD7D7",
    marginBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  errorIcon: {
    fontSize: 16,
  },
  errorText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    color: Palette.error,
    fontWeight: "600",
  },

  // Form
  formContainer: {
    gap: Spacing.lg,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.cardBackground,
    borderWidth: 1.5,
    borderColor: Palette.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    height: 50,
  },
  inputWrapperFocused: {
    borderColor: Palette.primaryGreen,
    backgroundColor: Palette.cardBackground,
  },
  inputIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    color: Palette.primaryText,
    height: "100%",
  },
  eyeBtn: {
    padding: 6,
  },
  eyeBtnText: {
    fontSize: 16,
  },

  // Submit
  submitButton: {
    backgroundColor: Palette.darkGreen,
    paddingVertical: 15,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.xs,
    ...Shadows.card,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.white,
  },

  // Switch
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  switchText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },
  switchLink: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.activeGreen,
  },
});
