/**
 * CropDoc - Agronomy PDF Reports Archive (reports.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * When farmers generate PDF reports from leaf diagnoses, this screen serves as their permanent
 * agronomy document archive.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Offline Document Access: Farmers can view, re-open, print, or re-share generated PDF reports
 *    without having to scan the leaf again.
 * 2. Instant WhatsApp Sharing: Direct action button to send the PDF report to agricultural dealers
 *    or local plant pathology experts.
 * 3. Search & Delete: Includes keyword search by crop/disease and safe report deletion.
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
  ActivityIndicator,
  TextInput,
  Platform,
  Animated,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import {
  getPdfReports,
  deletePdfReportRecord,
  PdfReportRecord,
} from "../services/storageService";
import { generateAndSharePdfReport } from "../services/pdfReportService";
import { useLanguage } from "../context/LanguageContext";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

export default function ReportsScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { isWide } = useResponsive();

  const [reports, setReports] = useState<PdfReportRecord[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadReports = async () => {
    const list = await getPdfReports();
    setReports(list);
  };

  useEffect(() => {
    loadReports();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [])
  );

  const handleOpenReport = async (item: PdfReportRecord) => {
    try {
      setOpeningId(item.id);
      await generateAndSharePdfReport(item.reportData);
    } catch (err) {
      console.log("Error opening PDF report:", err);
      Alert.alert("Report Error", "Unable to open or share this PDF report.");
    } finally {
      setOpeningId(null);
    }
  };

  const handleDeleteReport = (item: PdfReportRecord) => {
    Alert.alert(
      t("deleteReportTitle") || "Delete Report",
      `${t("deleteReportMsg") || "Delete PDF report for"} (${item.crop} - ${item.disease})?`,
      [
        { text: t("cancelBtn") || "Cancel", style: "cancel" },
        {
          text: t("deleteBtn") || "Delete",
          style: "destructive",
          onPress: async () => {
            await deletePdfReportRecord(item.id);
            await loadReports();
          },
        },
      ]
    );
  };

  const filteredReports = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return reports;
    return reports.filter(
      (r) =>
        r.crop.toLowerCase().includes(q) ||
        r.disease.toLowerCase().includes(q)
    );
  }, [reports, searchQuery]);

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
                {t("reportsTitle") || "Saved Diagnosis Reports"}
              </Text>
              <Text style={styles.headerSubtitle}>
                {reports.length} {reports.length === 1 ? "PDF" : "PDFs"} Generated
              </Text>
            </View>

            <View style={{ width: 40 }} />
          </View>

          {/* Metric Summary */}
          {reports.length > 0 && (
            <View style={styles.summaryCard}>
              <View style={styles.summaryIconBox}>
                <Text style={styles.summaryEmoji}>📄</Text>
              </View>
              <View style={styles.summaryTextBox}>
                <Text style={styles.summaryNumber}>{reports.length}</Text>
                <Text style={styles.summaryLabel}>
                  {t("reportsCount") || "Generated Farm Agronomy Reports"}
                </Text>
              </View>
            </View>
          )}

          {/* Search Bar */}
          {reports.length > 0 && (
            <View style={styles.searchBar}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search reports by crop or disease..."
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
          {/* {"reported list or empty state goes herer"} */}

          {/* Reports List or Empty State */}
          {reports.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIcon}>📄</Text>
              </View>
              <Text style={styles.emptyTitle}>
                {t("noReportsYet") || "No Reports Generated Yet"}
              </Text>
              <Text style={styles.emptySubtitle}>
                {t("noReportsDesc") ||
                  "Generate scientific PDF reports from any diagnosis result to share with field officers or keep for farm records."}
              </Text>

              <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => router.push("/(tabs)/scan")}
                activeOpacity={0.88}
              >
                <Text style={styles.scanBtnEmoji}>📷</Text>
                <Text style={styles.scanBtnText}>
                  {t("scanCropLeafBtn") || "Scan Leaf to Generate"}
                </Text>
              </TouchableOpacity>
            </View>
          ) : filteredReports.length === 0 ? (
            <View style={styles.noResultsBox}>
              <Text style={styles.noResultsEmoji}>🔎</Text>
              <Text style={styles.noResultsTitle}>No Matches Found</Text>
              <Text style={styles.noResultsText}>
                No reports match &ldquo;{searchQuery}&rdquo;.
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
              {filteredReports.map((item) => (
                <View key={item.id} style={styles.reportCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cropBadge}>
                      <Text style={styles.cropBadgeText}>🌿 {item.crop}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDeleteReport(item)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Text style={styles.deleteBtnText}>🗑️ Delete</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.diseaseName}>{item.disease}</Text>

                  <View style={styles.metaRow}>
                    <View style={styles.metaBadge}>
                      <Text style={styles.metaBadgeText}>
                        {item.confidence > 0 ? `${item.confidence}% Confidence` : "Verified"}
                      </Text>
                    </View>
                    <Text style={styles.metaDate}>📅 {item.date}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.openBtn}
                    onPress={() => handleOpenReport(item)}
                    activeOpacity={0.85}
                    disabled={openingId === item.id}
                  >
                    {openingId === item.id ? (
                      <View style={styles.loadingRow}>
                        <ActivityIndicator size="small" color={Palette.white} />
                        <Text style={styles.openBtnText}>{t("openingReport") || "Opening..."}</Text>
                      </View>
                    ) : (
                      <View style={styles.btnRow}>
                        <Text style={styles.btnEmoji}>📄</Text>
                        <Text style={styles.openBtnText}>
                          {t("openSharePdfBtn") || "Open & Share PDF"}
                        </Text>
                      </View>
                    )}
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
  reportCard: {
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
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    backgroundColor: "#FDF2F2",
  },
  deleteBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: Palette.error,
  },
  diseaseName: {
    fontSize: Typography.sizes.md,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  metaBadge: {
    backgroundColor: Palette.cardMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  metaBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Palette.freshGreen,
  },
  metaDate: {
    fontSize: 11,
    color: Palette.mutedText,
  },
  openBtn: {
    backgroundColor: Palette.forestGreen,
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  btnEmoji: {
    fontSize: 16,
  },
  openBtnText: {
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
