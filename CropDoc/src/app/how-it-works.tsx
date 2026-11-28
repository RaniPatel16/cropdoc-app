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

const STEPS = [
  {
    step: 1,
    emoji: "📷",
    title: "Take a Leaf Photo",
    desc: "Use the live camera viewfinder or choose an affected plant leaf photo from your gallery. Ensure the leaf is well-lit and in clear focus.",
  },
  {
    step: 2,
    emoji: "🔬",
    title: "CropDoc Analyzes the Leaf",
    desc: "The diagnostic system examines the visual patterns, lesions, discolorations, and symptoms on the foliage.",
  },
  {
    step: 3,
    emoji: "🎯",
    title: "Disease is Identified",
    desc: "CropDoc outputs the detected disease name, infected crop variety, and a visual confidence percentage meter.",
  },
  {
    step: 4,
    emoji: "💊",
    title: "Treatment is Provided",
    desc: "Receive immediate organic remedies (such as neem oil solutions) and recommended chemical fungicides with proper dosage instructions.",
  },
  {
    step: 5,
    emoji: "📋",
    title: "Diagnosis is Saved",
    desc: "The scan log is securely archived in your local history so you can monitor crop recovery and field health over the harvest cycle.",
  },
];

export default function HowItWorksScreen() {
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
              <Text style={styles.headerTitle}>How It Works</Text>
              <Text style={styles.headerSubtitle}>5-Step Diagnosis Protocol</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroEmoji}>💡</Text>
            </View>
            <Text style={styles.heroTitle}>Simple 5-Step Diagnostics</Text>
            <Text style={styles.heroSubtitle}>
              CropDoc assists farmers in catching plant diseases early to protect crop yields and reduce chemical wastage.
            </Text>
          </View>

          {/* Steps */}
          <View style={styles.stepsContainer}>
            {STEPS.map((item) => (
              <View key={item.step} style={styles.stepCard}>
                <View style={styles.stepNumBadge}>
                  <Text style={styles.stepNumText}>{item.step}</Text>
                </View>

                <View style={styles.stepContent}>
                  <View style={styles.stepTitleRow}>
                    <Text style={styles.stepEmoji}>{item.emoji}</Text>
                    <Text style={styles.stepTitle}>{item.title}</Text>
                  </View>
                  <Text style={styles.stepDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Action Button */}
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push("/(tabs)/scan")}
            activeOpacity={0.88}
          >
            <Text style={styles.actionBtnEmoji}>📷</Text>
            <Text style={styles.actionBtnText}>Try Leaf Scan Now</Text>
          </TouchableOpacity>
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
    backgroundColor: Palette.forestGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.xl,
    ...Shadows.elevated,
  },
  heroBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  heroEmoji: {
    fontSize: 24,
  },
  heroTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.white,
    marginBottom: 4,
    textAlign: "center",
  },
  heroSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.softMint,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 420,
  },
  stepsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  stepCard: {
    flexDirection: "row",
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: Spacing.md,
    ...Shadows.card,
  },
  stepNumBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.softMint,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepNumText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "900",
    color: Palette.forestGreen,
  },
  stepContent: {
    flex: 1,
  },
  stepTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  stepEmoji: {
    fontSize: 16,
  },
  stepTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  stepDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    lineHeight: 18,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.forestGreen,
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    gap: Spacing.xs,
    ...Shadows.card,
  },
  actionBtnEmoji: {
    fontSize: 18,
  },
  actionBtnText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
  },
});
