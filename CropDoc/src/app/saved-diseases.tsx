/**
 * CropDoc - Bookmarked Crop Diseases Screen (saved-diseases.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * Farmers often face recurring seasonal diseases (e.g. Early Blight in Tomato or Powdery Mildew).
 * This screen lets them bookmark important diseases so they can quickly reference recommended
 * treatments and chemical spray schedules anytime without re-scanning.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Offline & Cloud Sync: Saved bookmarks persist offline in AsyncStorage and sync to MongoDB Atlas.
 * 2. One-Tap Treatment Protocol: Tapping any saved disease opens its complete treatment breakdown.
 * 3. Searchable Library: Filter saved diseases by keyword for fast field reference.
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Platform,
  Animated,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import {
  getSavedDiseases,
  removeFavoriteDisease,
  SavedDisease,
} from "../services/storageService";
import { useLanguage } from "../context/LanguageContext";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

export default function SavedDiseasesScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { isWide } = useResponsive();

  const [savedList, setSavedList] = useState<SavedDisease[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const loadSaved = async () => {
    const list = await getSavedDiseases();
    setSavedList(list);
  };

  useEffect(() => {
    loadSaved();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [])
  );

  const handleRemove = (item: SavedDisease) => {
    Alert.alert(
      t("removeFavoriteTitle") || "Remove Favorite",
      `${t("removeFavoriteMsg") || "Remove"} "${item.disease}"?`,
      [
        { text: t("cancelBtn") || "Cancel", style: "cancel" },
        {
          text: t("removeBtn") || "Remove",
          style: "destructive",
          onPress: async () => {
            await removeFavoriteDisease(item.id);
            await loadSaved();
          },
        },
      ]
    );
  };

  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return savedList;
    return savedList.filter(
      (item) =>
        item.crop.toLowerCase().includes(q) ||
        item.disease.toLowerCase().includes(q)
    );
  }, [savedList, searchQuery]);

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
            styles.container,
            isWide && styles.containerWide,
            {
              opacity: contentFade,
              transform: [{ translateY: contentSlide }],
            },
          ]}
        >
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
              <Text style={styles.headerTitle}>
                {t("savedDiseasesTitle") || "Disease Library & Favorites"}
              </Text>
              <Text style={styles.headerSubtitle}>
                {savedList.length} {savedList.length === 1 ? "Disease" : "Diseases"} Bookmarked
              </Text>
            </View>

            <View style={{ width: 40 }} />
          </View>

          {/* Metric Summary */}
          {savedList.length > 0 && (
            <View style={styles.summaryCard}>
              <View style={styles.summaryIconBox}>
                <Text style={styles.summaryEmoji}>⭐</Text>
              </View>
              <View style={styles.summaryTextBox}>
                <Text style={styles.summaryNumber}>{savedList.length}</Text>
                <Text style={styles.summaryLabel}>
                  {t("savedDiseasesCount") || "Saved Diseases in Library"}
                </Text>
              </View>
            </View>
          )}

          {/* Search Bar */}
          {savedList.length > 0 && (
            <View style={styles.searchBar}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search saved diseases by crop or name..."
                placeholderTextColor={Palette.mutedText}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Text style={styles.searchClear}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Empty State */}
          {savedList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIcon}>⭐</Text>
              </View>
              <Text style={styles.emptyTitle}>
                {t("noSavedDiseases") || "No Saved Diseases Yet"}
              </Text>
              <Text style={styles.emptySubtitle}>
                {t("noSavedDiseasesDesc") ||
                  "Tap the star button on any diagnosis result screen to bookmark remedies for quick offline reference."}
              </Text>

              <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => router.push("/(tabs)/scan")}
                activeOpacity={0.88}
              >
                <Text style={styles.scanBtnEmoji}>📷</Text>
                <Text style={styles.scanBtnText}>
                  {t("scanCropLeafBtn") || "Scan Crop Leaf"}
                </Text>
              </TouchableOpacity>
            </View>
          ) : filteredList.length === 0 ? (
            <View style={styles.noResultsBox}>
              <Text style={styles.noResultsEmoji}>🔎</Text>
              <Text style={styles.noResultsTitle}>No Matches Found</Text>
              <Text style={styles.noResultsText}>
                No saved diseases match &ldquo;{searchQuery}&rdquo;.
              </Text>
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => setSearchQuery("")}
              >
                <Text style={styles.resetBtnText}>Clear Search</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.cardsGrid, isWide && styles.cardsGridWide]}>
              {filteredList.map((item) => (
                <View key={item.id} style={styles.diseaseCard}>
                  {/* Card Header */}
                  <View style={styles.cardHeader}>
                    <View style={styles.cropBadge}>
                      <Text style={styles.cropBadgeText}>🌿 {item.crop}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => handleRemove(item)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Text style={styles.removeBtnText}>🗑️ Remove</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.diseaseName}>{item.disease}</Text>

                  {/* Symptoms Preview */}
                  {item.symptoms && item.symptoms.length > 0 && (
                    <View style={styles.symptomsBox}>
                      <Text style={styles.symptomsTitle}>🔍 Key Observed Symptoms</Text>
                      {item.symptoms.slice(0, 3).map((sym, idx) => (
                        <View key={idx} style={styles.symptomRow}>
                          <Text style={styles.bullet}>•</Text>
                          <Text style={styles.symptomText}>{sym}</Text>
                        </View>
                      ))}
                      {item.symptoms.length > 3 && (
                        <Text style={styles.moreSymptoms}>
                          +{item.symptoms.length - 3} more symptoms
                        </Text>
                      )}
                    </View>
                  )}

                  {/* View Details Action */}
                  <TouchableOpacity
                    style={styles.viewDetailsBtn}
                    onPress={() =>
                      router.push({
                        pathname: "/result",
                        params: {
                          isPlantLeaf: "true",
                          crop: item.crop,
                          disease: item.disease,
                          confidence: "95",
                          symptoms: JSON.stringify(item.symptoms || []),
                          diagnosisStatus: "identified",
                        },
                      })
                    }
                    activeOpacity={0.85}
                  >
                    <Text style={styles.viewDetailsText}>
                      View Treatment Protocol ➔
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </Animated.View>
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
    maxWidth: 880,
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
  summaryCard: {
    backgroundColor: Palette.forestGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
    ...Shadows.elevated,
  },
  summaryIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  summaryEmoji: {
    fontSize: 24,
  },
  summaryTextBox: {
    flex: 1,
  },
  summaryNumber: {
    fontSize: Typography.sizes["2xl"],
    fontWeight: "900",
    color: Palette.white,
  },
  summaryLabel: {
    fontSize: Typography.sizes.xs,
    color: Palette.softMint,
    fontWeight: "600",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
    minHeight: 46,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    color: Palette.primaryText,
  },
  searchClear: {
    fontSize: 14,
    color: Palette.mutedText,
    fontWeight: "700",
  },
  cardsGrid: {
    gap: Spacing.md,
  },
  cardsGridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  diseaseCard: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    width: "100%",
    ...Shadows.card,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  cropBadge: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  cropBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
  removeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    backgroundColor: "#FDF2F2",
  },
  removeBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: Palette.error,
  },
  diseaseName: {
    fontSize: Typography.sizes.md,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: Spacing.sm,
  },
  symptomsBox: {
    backgroundColor: Palette.cardMuted,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  symptomsTitle: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
    marginBottom: Spacing.xs,
  },
  symptomRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 2,
    gap: 4,
  },
  bullet: {
    fontSize: 12,
    color: Palette.secondaryText,
  },
  symptomText: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 17,
    flex: 1,
  },
  moreSymptoms: {
    fontSize: 11,
    color: Palette.mutedText,
    fontStyle: "italic",
    marginTop: 2,
  },
  viewDetailsBtn: {
    backgroundColor: Palette.freshGreen,
    borderRadius: BorderRadius.md,
    paddingVertical: 11,
    alignItems: "center",
  },
  viewDetailsText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
  },
  emptyContainer: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["3xl"],
    alignItems: "center",
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.subtle,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF9C4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  emptyIcon: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.xl,
    maxWidth: 340,
  },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
    ...Shadows.card,
  },
  scanBtnEmoji: {
    fontSize: 18,
  },
  scanBtnText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
  },
  noResultsBox: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 1,
    borderColor: Palette.border,
  },
  noResultsEmoji: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  noResultsTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  noResultsText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    marginBottom: Spacing.md,
  },
  resetBtn: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
  },
  resetBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
});
