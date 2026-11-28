import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

export default function AboutScreen() {
  const router = useRouter();
  const { isWide } = useResponsive();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isWide && styles.scrollContentWide,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isWide && styles.containerWide]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>About CropDoc</Text>
              <Text style={styles.headerSubtitle}>Precision Plant Health</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Brand Hero */}
          <View style={styles.heroCard}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoEmoji}>🌱</Text>
            </View>
            <Text style={styles.appName}>CropDoc</Text>
            <Text style={styles.version}>Version 2.1.0 · Smart Agronomy Platform</Text>
            <Text style={styles.tagline}>
              Smart Plant Pathology & Precision Farming
            </Text>
          </View>

          {/* Purpose */}
          <Text style={styles.sectionHeader}>Purpose & Mission</Text>
          <View style={styles.card}>
            <Text style={styles.bodyText}>
              CropDoc was engineered to democratize access to agronomic expertise
              for agricultural communities, farmers, and growers worldwide.
            </Text>
            <Text style={[styles.bodyText, { marginTop: 10 }]}>
              By transforming smartphone cameras into instant field diagnostics
              laboratories, CropDoc enables early identification of foliar
              infections before diseases spread across entire fields.
            </Text>
          </View>

          {/* Key Capabilities */}
          <Text style={styles.sectionHeader}>Key Capabilities</Text>
          <View style={styles.card}>
            <View style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <Text style={styles.featureIcon}>🔬</Text>
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>Instant Field Analysis</Text>
                <Text style={styles.featureDesc}>
                  Rapid identification of foliar blight, rust, leaf spots, and bacterial wilts.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <Text style={styles.featureIcon}>🌿</Text>
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>Dual Treatment Protocols</Text>
                <Text style={styles.featureDesc}>
                  Eco-friendly organic options alongside scientific chemical fungicide dosages.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <Text style={styles.featureIcon}>🛡️</Text>
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>Preventive Agronomy Care</Text>
                <Text style={styles.featureDesc}>
                  Practical crop spacing, drip watering, and rotation best practices.
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Designed for Agricultural Resilience</Text>
            <Text style={styles.copyright}>© 2026 CropDoc. All rights reserved.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.warmCream,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing["5xl"],
  },
  scrollContentWide: {
    paddingVertical: Spacing["3xl"],
    alignItems: "center",
  },
  container: {
    width: "100%",
  },
  containerWide: {
    maxWidth: 680,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.subtle,
  },
  backIcon: {
    fontSize: 26,
    color: Palette.forestGreen,
    fontWeight: "700",
    marginTop: -3,
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "900",
    color: Palette.forestGreen,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  heroCard: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    alignItems: "center",
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: Palette.softMint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Palette.freshGreen,
  },
  logoEmoji: {
    fontSize: 28,
  },
  appName: {
    fontSize: Typography.sizes.xl,
    fontWeight: "900",
    color: Palette.forestGreen,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  version: {
    fontSize: Typography.sizes.xs,
    color: Palette.mutedText,
    marginBottom: Spacing.sm,
  },
  tagline: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
    textAlign: "center",
  },
  sectionHeader: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.forestGreen,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  card: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  bodyText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    lineHeight: 19,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
  },
  featureIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.softMint,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  featureIcon: {
    fontSize: 18,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 11,
    color: Palette.secondaryText,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: Spacing.md,
  },
  footer: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
  },
  footerText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  copyright: {
    fontSize: 11,
    color: Palette.mutedText,
  },
});
