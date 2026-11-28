/**
 * CropDoc - Welcome / Onboarding Screen
 * 
 * The first screen displayed to unauthenticated users.
 * Introduces CropDoc's key agricultural capabilities:
 * - Instant Leaf Diagnosis
 * - Agronomist-Verified Remedies
 * - Multi-Language support
 * 
 * Provides navigation buttons to Log In or Create Account.
 */

import React, { useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useLanguage } from "../context/LanguageContext";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

export default function WelcomeScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { isDesktop, isTablet } = useResponsive();
  const isWide = isDesktop || isTablet;

  const contentFade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const contentSlide = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentFade, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(contentSlide, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isWide && styles.scrollContentWide,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.mainCard,
            isWide && styles.mainCardWide,
            {
              opacity: contentFade,
              transform: [{ translateY: contentSlide }],
            },
          ]}
        >
          {/* Brand Header */}
          <View style={styles.brandContainer}>
            <Animated.View
              style={[
                styles.logoBadge,
                { transform: [{ scale: logoScale }] },
              ]}
            >
              <Image
                source={require("../../assets/images/cropdoc-logo.png")}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </Animated.View>
            <Text style={styles.appName}>CropDoc</Text>
            <View style={styles.taglinePill}>
              <Text style={styles.taglinePillText}>{t("aiDiagnosis") || "Smart Agricultural AI"}</Text>
            </View>
            <Text style={styles.description}>
              {t("heroSubtitle") ||
                "Smart crop disease detection and precision farming assistance for healthier yields."}
            </Text>
          </View>

          {/* Value Props / Highlights */}
          <View style={styles.featuresContainer}>
            <View style={styles.featureItem}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>🔬</Text>
              </View>
              <View style={styles.featureTextBox}>
                <Text style={styles.featureTitle}>{t("detectDisease") || "Instant Leaf Diagnosis"}</Text>
                <Text style={styles.featureDesc}>
                  {t("detectDiseaseDesc") || "Accurately detect fungal, bacterial, and pest damage from a single photo."}
                </Text>
              </View>
            </View>

            <View style={styles.featureDivider} />

            <View style={styles.featureItem}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>💊</Text>
              </View>
              <View style={styles.featureTextBox}>
                <Text style={styles.featureTitle}>{t("treatmentAdvice") || "Scientific Remedies"}</Text>
                <Text style={styles.featureDesc}>
                  {t("treatmentAdviceDesc") || "Clear organic methods, dosage guidelines, and preventive cultural advice."}
                </Text>
              </View>
            </View>

            <View style={styles.featureDivider} />

            <View style={styles.featureItem}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>📄</Text>
              </View>
              <View style={styles.featureTextBox}>
                <Text style={styles.featureTitle}>{t("savedReports") || "Farm Reports & History"}</Text>
                <Text style={styles.featureDesc}>
                  Track your crop health timeline and export agronomy PDF reports.
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => router.push("/login")}
              activeOpacity={0.88}
            >
              <Text style={styles.loginButtonText}>
                {t("login") || "Log In"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signupButton}
              onPress={() => router.push("/signup")}
              activeOpacity={0.88}
            >
              <Text style={styles.signupButtonText}>
                {t("signup") || "Create Account"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.footerNote}>
              Built for modern farmers, agriculturalists & growers
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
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
  mainCard: {
    width: "100%",
    maxWidth: 500,
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["3xl"],
    padding: Spacing["2xl"],
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.elevated,
  },
  mainCardWide: {
    padding: Spacing["3xl"],
  },

  // Brand Header
  brandContainer: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  logoBadge: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: Palette.cardBackground,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    borderWidth: 1.5,
    borderColor: Palette.border,
    padding: 6,
    ...Shadows.card,
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  appName: {
    fontSize: Typography.sizes["3xl"],
    fontWeight: "900",
    color: Palette.darkGreen,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  taglinePill: {
    backgroundColor: Palette.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    marginBottom: Spacing.md,
  },
  taglinePillText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  description: {
    fontSize: Typography.sizes.sm,
    color: Palette.secondaryText,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 360,
  },

  // Features List
  featuresContainer: {
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.lg,
    marginBottom: Spacing["2xl"],
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  featureIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Palette.white,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.subtle,
  },
  featureIcon: {
    fontSize: 20,
  },
  featureTextBox: {
    flex: 1,
  },
  featureTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.darkGreen,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 16,
  },
  featureDivider: {
    height: 1,
    backgroundColor: Palette.pastelGreen,
    marginVertical: Spacing.md,
  },

  // Action Buttons
  actionsContainer: {
    gap: Spacing.md,
  },
  loginButton: {
    backgroundColor: Palette.darkGreen,
    paddingVertical: 15,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.card,
  },
  loginButtonText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.white,
  },
  signupButton: {
    backgroundColor: Palette.cardBackground,
    paddingVertical: 15,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: Palette.border,
  },
  signupButtonText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  footerNote: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    textAlign: "center",
    marginTop: Spacing.xs,
  },
});
