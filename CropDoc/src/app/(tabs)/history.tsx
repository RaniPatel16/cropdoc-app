/**
 * CropDoc - Scan History Screen (history.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * This screen allows farmers to review, search, and manage all past crop disease diagnoses.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Offline & Cloud History: Loads records from `storageService`, which pulls from local AsyncStorage
 *    and synchronizes with MongoDB Atlas in the background.
 * 2. Instant Re-Diagnosis: Tapping any previous scan re-opens the full `result.tsx` diagnostic breakdown.
 * 3. Search & Filter: Allows filtering by crop type or searching by disease name using `useMemo` for speed.
 * 4. useFocusEffect Hook: Ensures new scans taken from the camera immediately appear in the list when
 *    navigating to this tab.
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  TextInput,
  Platform,
  Animated,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import {
  getScanHistory,
  clearScanHistory,
  deleteScanRecord,
  HistoryRecord,
} from "../../services/storageService";
import { useLanguage } from "../../context/LanguageContext";
import { useResponsive } from "../../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../../constants/theme";

function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateString;
  }
}

export default function HistoryScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { isDesktop, isTablet, isWide } = useResponsive();

  const [historyList, setHistoryList] = useState<HistoryRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCropFilter, setSelectedCropFilter] = useState("All");

  const loadHistory = async () => {
    const records = await getScanHistory();
    setHistoryList(records);
  };

  const handleClearHistory = () => {
    Alert.alert(
      t("clearHistoryTitle") || "Clear Scan History",
      t("clearHistoryMsg") || "Are you sure you want to delete all past scan records?",
      [
        { text: t("cancelBtn") || "Cancel", style: "cancel" },
        {
          text: t("clearAllBtn") || "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearScanHistory();
            setHistoryList([]);
          },
        },
      ]
    );
  };

  const handleDeleteItem = (item: HistoryRecord) => {
    Alert.alert(
      "Delete Scan Record",
      `Delete diagnosis record for ${item.crop} (${item.disease})?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteScanRecord(item.id);
            await loadHistory();
          },
        },
      ]
    );
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const cropFilters = useMemo(() => {
    const crops = new Set<string>();
    crops.add("All");
    historyList.forEach((r) => {
      if (r.crop) crops.add(r.crop.trim());
    });
    return Array.from(crops);
  }, [historyList]);

  const filteredHistory = useMemo(() => {
    return historyList.filter((item) => {
      const matchesCrop =
        selectedCropFilter === "All" ||
        item.crop.toLowerCase() === selectedCropFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.crop.toLowerCase().includes(q) ||
        item.disease.toLowerCase().includes(q);

      return matchesCrop && matchesSearch;
    });
  }, [historyList, selectedCropFilter, searchQuery]);

  const healthyCount = useMemo(() => {
    return historyList.filter((h) => h.disease.toLowerCase() === "healthy").length;
  }, [historyList]);

  const diseaseCount = historyList.length - healthyCount;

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
              onPress={() => router.push("/(tabs)/home")}
              activeOpacity={0.7}
            >
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>

            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>{t("historyTitle") || "Scan History"}</Text>
              <Text style={styles.headerSubtitle}>
                {historyList.length} {historyList.length === 1 ? "Record" : "Records"} Tracked
              </Text>
            </View>

            {historyList.length > 0 ? (
              <TouchableOpacity
                style={styles.clearHeaderButton}
                onPress={handleClearHistory}
                activeOpacity={0.7}
              >
                <Text style={styles.clearHeaderText}>{t("clearBtn") || "Clear"}</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 40 }} />
            )}
          </View>

          {/* Stat Summary Metrics */}
          {historyList.length > 0 && (
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{historyList.length}</Text>
                <Text style={styles.statLabel}>Total Scans</Text>
              </View>

              <View style={[styles.statCard, styles.statCardAlert]}>
                <Text style={[styles.statNumber, styles.statNumberAlert]}>
                  {diseaseCount}
                </Text>
                <Text style={styles.statLabel}>Diseases Detected</Text>
              </View>

              <View style={[styles.statCard, styles.statCardHealthy]}>
                <Text style={[styles.statNumber, styles.statNumberHealthy]}>
                  {healthyCount}
                </Text>
                <Text style={styles.statLabel}>Healthy Leaves</Text>
              </View>
            </View>
          )}

          {/* Search & Filter */}
          {historyList.length > 0 && (
            <View style={styles.searchSection}>
              <View style={styles.searchInputWrap}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by crop or disease name..."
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

              {cropFilters.length > 2 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterChipRow}
                >
                  {cropFilters.map((cropName) => {
                    const isSelected = selectedCropFilter === cropName;
                    return (
                      <TouchableOpacity
                        key={cropName}
                        style={[
                          styles.filterChip,
                          isSelected && styles.filterChipActive,
                        ]}
                        onPress={() => setSelectedCropFilter(cropName)}
                        activeOpacity={0.75}
                      >
                        <Text
                          style={[
                            styles.filterChipText,
                            isSelected && styles.filterChipTextActive,
                          ]}
                        >
                          {cropName === "All" ? "🌱 All Crops" : cropName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}

          {/* List or Empty State */}
          {historyList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIcon}>📋</Text>
              </View>
              <Text style={styles.emptyTitle}>{t("noScansYet") || "No Scan Records"}</Text>
              <Text style={styles.emptySubtitle}>
                {t("noScansDesc") ||
                  "Every leaf diagnosis you run will be securely preserved here for timeline review."}
              </Text>

              <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => router.push("/(tabs)/scan")}
                activeOpacity={0.88}
              >
                <Text style={styles.scanBtnEmoji}>📷</Text>
                <Text style={styles.scanBtnText}>Start First Crop Scan</Text>
              </TouchableOpacity>
            </View>
          ) : filteredHistory.length === 0 ? (
            <View style={styles.noResultsBox}>
              <Text style={styles.noResultsEmoji}>🔎</Text>
              <Text style={styles.noResultsTitle}>No Matching Scans</Text>
              <Text style={styles.noResultsText}>
                No records match &ldquo;{searchQuery || selectedCropFilter}&rdquo;.
              </Text>
              <TouchableOpacity
                style={styles.resetFilterBtn}
                onPress={() => {
                  setSearchQuery("");
                  setSelectedCropFilter("All");
                }}
              >
                <Text style={styles.resetFilterBtnText}>Reset Filter</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.historyGrid, isWide && styles.historyGridWide]}>
              {filteredHistory.map((item) => {
                const isHealthy = item.disease.toLowerCase() === "healthy";
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.historyCard}
                    onPress={() =>
                      router.push({
                        pathname: "/result",
                        params: {
                          imageUri: item.imageUri || undefined,
                          isPlantLeaf: "true",
                          crop: item.crop,
                          disease: item.disease,
                          confidence: item.confidence.toString(),
                          diagnosisStatus: isHealthy ? "healthy" : "identified",
                        },
                      })
                    }
                    activeOpacity={0.85}
                  >
                    <View style={styles.cardImageContainer}>
                      {item.imageUri ? (
                        <Image
                          source={{ uri: item.imageUri }}
                          style={styles.cardImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.cardImagePlaceholder}>
                          <Text style={styles.placeholderEmoji}>
                            {isHealthy ? "🌿" : "🍂"}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.cardContent}>
                      <View style={styles.cardTopRow}>
                        <View style={styles.cropTag}>
                          <Text style={styles.cropTagText}>🌿 {item.crop}</Text>
                        </View>
                        <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                      </View>

                      <Text style={styles.diseaseName} numberOfLines={2}>
                        {item.disease}
                      </Text>

                      <View style={styles.cardBottomRow}>
                        <View style={styles.confidencePill}>
                          <Text
                            style={[
                              styles.confidenceText,
                              { color: isHealthy ? Palette.success : Palette.warning },
                            ]}
                          >
                            {isHealthy ? "Healthy Leaf" : `${item.confidence}% Confidence`}
                          </Text>
                        </View>

                        <TouchableOpacity
                          style={styles.deleteIconButton}
                          onPress={() => handleDeleteItem(item)}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                          <Text style={styles.deleteIconText}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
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
    maxWidth: 960,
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
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.forestGreen,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  clearHeaderButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
    backgroundColor: "#FDF2F2",
    borderWidth: 1,
    borderColor: "#FAD1D1",
  },
  clearHeaderText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.error,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.subtle,
  },
  statCardAlert: {
    backgroundColor: "#FFF9F9",
    borderColor: "#FAD1D1",
  },
  statCardHealthy: {
    backgroundColor: "#F5FBF7",
    borderColor: "#C8E6D3",
  },
  statNumber: {
    fontSize: Typography.sizes.xl,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  statNumberAlert: {
    color: Palette.error,
  },
  statNumberHealthy: {
    color: Palette.success,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: Palette.secondaryText,
    textAlign: "center",
  },

  // Search
  searchSection: {
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  searchInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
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
  filterChipRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    backgroundColor: Palette.white,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  filterChipActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  filterChipText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  filterChipTextActive: {
    color: Palette.white,
    fontWeight: "800",
  },

  // Grid
  historyGrid: {
    gap: Spacing.md,
  },
  historyGridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  historyCard: {
    flexDirection: "row",
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: Spacing.md,
    ...Shadows.card,
    width: "100%",
  },
  cardImageContainer: {
    width: 74,
    height: 74,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    backgroundColor: Palette.cardMuted,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardImagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderEmoji: {
    fontSize: 28,
  },
  cardContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cropTag: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  cropTagText: {
    fontSize: 11,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
  dateText: {
    fontSize: 11,
    color: Palette.mutedText,
  },
  diseaseName: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
    marginVertical: 2,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  confidencePill: {
    flexDirection: "row",
    alignItems: "center",
  },
  confidenceText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
  },
  deleteIconButton: {
    padding: Spacing.xs,
  },
  deleteIconText: {
    fontSize: 14,
  },

  // Empty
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
    backgroundColor: Palette.softMint,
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
  resetFilterBtn: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
  },
  resetFilterBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
});
