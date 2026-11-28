/**
 * CropDoc - User Signup Screen
 * 
 * This screen allows new users (farmers/agronomists) to create an account.
 * It collects Full Name, Email, optional Mobile number, Password, and Password Confirmation.
 * 
 * Features:
 * 1. Form Validation (email format check, 8-character password requirement, password matching).
 * 2. Visual Password Show/Hide toggles for easy typing.
 * 3. Smooth fade-in animation on mount.
 * 4. Integration with AuthContext for secure user registration and session management.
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

export default function SignupScreen() {
  // Navigation hook to redirect users after registration
  const router = useRouter();

  // Custom Context hooks for authentication state and trilingual translations
  const { signup } = useAuth();
  const { t } = useLanguage();

  // Responsive layout helper for mobile vs tablet/desktop displays
  const { isDesktop, isTablet } = useResponsive();
  const isWide = isDesktop || isTablet;

  // Form input state variables
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI state for password visibility toggles and active field styling
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Loading and error state handling
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Smooth entrance animation values
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(14)).current;

  // Run entrance animation once when screen loads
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
   * Helper function to validate all form input fields before sending data to backend
   */
  const validateForm = (): boolean => {
    setErrorMessage(null);

    // 1. Check Full Name
    if (!name.trim()) {
      setErrorMessage("Please enter your full name.");
      return false;
    }

    // 2. Check Email presence
    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return false;
    }

    // 3. Check Email format using standard regex
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage("Please enter a valid email address (e.g. farmer@example.com).");
      return false;
    }

    // 4. Check Password presence and minimum length
    if (!password) {
      setErrorMessage("Please enter a password.");
      return false;
    }

    if (password.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return false;
    }

    // 5. Ensure Password and Confirm Password match exactly
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both fields.");
      return false;
    }

    return true;
  };

  /**
   * Submit registration to backend auth API
   */
  const handleSignup = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await signup(
        name.trim(),
        email.trim(),
        password,
        confirmPassword,
        mobile.trim()
      );

      if (res.success) {
        // Registration successful -> Navigate directly into main app tabs
        router.replace("/(tabs)/home");
      } else {
        setErrorMessage(res.message || "Registration failed. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Something went wrong. Please check your network.");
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
            {/* Header */}
            <View style={styles.headerRow}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Text style={styles.backIcon}>‹</Text>
              </TouchableOpacity>
              <View style={styles.headerTextWrap}>
                <Text style={styles.screenTitle}>
                  {t("signup") || "Create Account"}
                </Text>
                <Text style={styles.screenSubtitle}>
                  Join CropDoc Smart Agriculture
                </Text>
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
              {/* Full Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("fullName") || "Full Name"} *
                </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "name" && styles.inputWrapperFocused,
                  ]}
                >
                  <Text style={styles.inputIcon}>👤</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter your name"
                    placeholderTextColor={Palette.secondaryText}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              {/* Email Address */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("emailAddress") || "Email Address"} *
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

              {/* Mobile Number (Optional) */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("mobileNumber") || "Mobile Number (Optional)"}
                </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "mobile" && styles.inputWrapperFocused,
                  ]}
                >
                  <Text style={styles.inputIcon}>📱</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="+91 98765 43210"
                    placeholderTextColor={Palette.secondaryText}
                    value={mobile}
                    onChangeText={setMobile}
                    keyboardType="phone-pad"
                    onFocus={() => setFocusedField("mobile")}
                    onBlur={() => setFocusedField(null)}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("password") || "Password"} *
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
                    placeholder="At least 8 characters"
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

              {/* Confirm Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {t("confirmPassword") || "Confirm Password"} *
                </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "confirmPassword" && styles.inputWrapperFocused,
                  ]}
                >
                  <Text style={styles.inputIcon}>🔐</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Re-enter password"
                    placeholderTextColor={Palette.secondaryText}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    onFocus={() => setFocusedField("confirmPassword")}
                    onBlur={() => setFocusedField(null)}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.eyeBtnText}>
                      {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Submit CTA */}
              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={handleSignup}
                disabled={loading}
                activeOpacity={0.88}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={Palette.white} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {t("signup") || "Create Account"}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Switch to Login */}
              <View style={styles.switchRow}>
                <Text style={styles.switchText}>
                  {t("alreadyHaveAccount") || "Already have an account?"}
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/login")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.switchLink}>
                    {" "}{t("login") || "Log In"}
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
    gap: Spacing.md,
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
    marginTop: Spacing.sm,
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
