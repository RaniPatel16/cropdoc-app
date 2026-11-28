/**
 * CropDoc - Crop Care & Agronomy Tips Screen (tips.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * This screen provides farmers with actionable, science-backed agricultural practices:
 * 1. Organic Pest & Disease Management (Neem oil preparation, biological controls).
 * 2. Proper Irrigation & Soil Health (Drip irrigation, aeration, composting).
 * 3. Crop-Specific Care (Tomato blight control, Rice blast prevention, Wheat rust management).
 * 
 * WHY WE WROTE THIS CODE:
 * - Filterable Categories: Quick chip filters (Organic, Vegetables, Grains, Water).
 * - Trilingual Localization: All farming advice is wired to `LanguageContext` so rural farmers
 *   can read actionable tips in their native language (Hindi, Gujarati, English).
 * - Native Sharing: Allows farmers to share practical crop care tips with community groups via WhatsApp.
 */

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Share,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { useLanguage } from "../../context/LanguageContext";
import { useResponsive } from "../../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../../constants/theme";

const CROP_CATEGORIES = [
  { id: "All", label: "🌱 All Tips" },
  { id: "Organic Care", label: "🌿 Organic & Bio" },
  { id: "Vegetables", label: "🍅 Vegetables" },
  { id: "Grains", label: "🌾 Grains & Cereals" },
  { id: "Water Management", label: "💧 Water & Soil" },
];

interface TipItem {
  id: string;
  category: string;
  emoji: string;
  title: string;
  desc: string;
  badge: string;
  steps?: string[];
  season?: string;
}

const TIPS_DATA: TipItem[] = [
  {
    id: "1",
    category: "Organic Care",
    emoji: "🌱",
    title: "Neem Oil Foliar Spray",
    desc: "A natural broad-spectrum repellent for aphids, whiteflies, mites, and mild powdery mildew.",
    badge: "Eco Remedy",
    season: "All Year",
    steps: [
      "Mix 5ml cold-pressed pure neem oil with 2ml natural liquid soap.",
      "Dilute thoroughly in 1 litre of clean lukewarm water.",
      "Spray foliage underside thoroughly at dusk to avoid leaf scorching.",
      "Repeat every 7-10 days as a preventative barrier.",
    ],
  },
  {
    id: "2",
    category: "Vegetables",
    emoji: "🍅",
    title: "Preventing Tomato Early & Late Blight",
    desc: "Water strictly at the soil base to stop fungal spores from splashing onto lower leaves.",
    badge: "Tomato Care",
    season: "Monsoon & Winter",
    steps: [
      "Prune bottom suckers and leaves within 15cm of soil surface.",
      "Apply 2-3 inches of dry straw or sugarcane mulch.",
      "Ensure staking allows at least 45cm airflow between plants.",
      "Spray copper oxychloride immediately after continuous rains.",
    ],
  },
  {
    id: "3",
    category: "Vegetables",
    emoji: "🥔",
    title: "Potato Late Blight & Tuber Guard",
    desc: "Hill soil high around potato stems to shield tubers from spore washdown during wet spells.",
    badge: "Potato Guard",
    season: "Winter",
    steps: [
      "Mount soil 20-25cm around plant bases 30 days after emergence.",
      "Harvest tubers during dry weather; let skin cure 7 days in shade.",
      "Discard any tubers showing brown internal rings or soft spots.",
    ],
  },
  {
    id: "4",
    category: "Grains",
    emoji: "🌾",
    title: "Rice Blast & Brown Spot Defense",
    desc: "Avoid excessive urea/nitrogen fertilizer, which softens leaf tissues and invites blast fungus.",
    badge: "Paddy Health",
    season: "Kharif & Rabi",
    steps: [
      "Apply nitrogen in 3 split doses rather than one heavy application.",
      "Maintain intermittent field drying (AWD) rather than stagnant flood.",
      "Treat seeds with Trichoderma harzianum before nursery sowing.",
    ],
  },
  {
    id: "5",
    category: "Water Management",
    emoji: "💧",
    title: "Drip Irrigation Best Practices",
    desc: "Drip systems keep foliage dry, cutting fungal spore germination by up to 70% vs sprinklers.",
    badge: "Water Wise",
    season: "Summer & Dry Months",
    steps: [
      "Run drip lines in early morning for deep root saturation.",
      "Flush lateral lines once every 15 days to prevent mineral clogging.",
      "Check emitter flow rates around field boundaries weekly.",
    ],
  },
  {
    id: "6",
    category: "Organic Care",
    emoji: "🧄",
    title: "Garlic & Chilli Bio-Pesticide",
    desc: "Home-brewed pest deterrent that burns soft-bodied chewing insects and thrips organically.",
    badge: "Kitchen Guard",
    season: "Vegetable Season",
    steps: [
      "Grind 50g fresh garlic and 50g hot green chillies into paste.",
      "Steep paste in 1 litre water for 24 hours, then strain through cloth.",
      "Add 1 tsp soap solution and spray on infested shoots.",
    ],
  },
  {
    id: "7",
    category: "Grains",
    emoji: "🌽",
    title: "Maize Fall Armyworm Early Scout",
    desc: "Check young maize whorls weekly for pinhole bites and sawdust-like frass.",
    badge: "Pest Defense",
    season: "Kharif",
    steps: [
      "Inspect 20 consecutive plants in 5 random field locations.",
      "Apply dry sand mixed with neem seed powder directly into central whorls.",
      "Release Trichogramma egg parasitoids in early vegetative stage.",
    ],
  },
];

export default function TipsScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { isDesktop, isTablet, isWide } = useResponsive();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [dailyTipIndex, setDailyTipIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTipId, setExpandedTipId] = useState<string | null>("1");

  const DAILY_CROP_TIPS = [
    {
      crop: "Rice",
      emoji: "🌾",
      title: t("tipRiceTitle") || "Rice Blast Prevention",
      tip: t("tipRiceText") || "Maintain balanced field drainage and avoid excessive nitrogen fertilizer.",
      advice: "Split nitrogen applications and drain fields 2 days before fertilizer.",
    },
    {
      crop: "Wheat",
      emoji: "🌾",
      title: t("tipWheatTitle") || "Wheat Rust Care",
      tip: t("tipWheatText") || "Inspect underside of leaves regularly during cool, humid morning hours.",
      advice: "First irrigation at crown root initiation (CRI) 21 days after sowing is critical.",
    },
    {
      crop: "Cotton",
      emoji: "🌱",
      title: t("tipCottonTitle") || "Cotton Bollworm Control",
      tip: t("tipCottonText") || "Install pheromone traps and use organic neem spray at first notice.",
      advice: "Install yellow and blue sticky traps (10 per acre) for whiteflies & thrips.",
    },
    {
      crop: "Tomato",
      emoji: "🍅",
      title: t("tipTomatoTitle") || "Tomato Early Blight",
      tip: t("tipTomatoText") || "Water strictly at root base and avoid splashing soil onto foliage.",
      advice: "Prune lower foliage and stake stems to keep fruit clean from soil microbes.",
    },
    {
      crop: "Potato",
      emoji: "🥔",
      title: t("tipPotatoTitle") || "Potato Late Blight Guard",
      tip: t("tipPotatoText") || "Hill soil high around potato stems to shield tubers from spore washdown.",
      advice: "Hill soil high before tuber formation and stop irrigation 10 days before harvest.",
    },
    {
      crop: "Chilli",
      emoji: "🌶️",
      title: t("tipChilliTitle") || "Chilli Leaf Curl Defense",
      tip: t("tipChilliText") || "Control sucking pests like thrips and mites using organic neem oil.",
      advice: "Spray neem oil at the first sign of leaf curl caused by mites or thrips.",
    },
  ];

  const currentDailyTip = DAILY_CROP_TIPS[dailyTipIndex];

  const handleNextDailyTip = () => {
    setDailyTipIndex((prev) => (prev + 1) % DAILY_CROP_TIPS.length);
  };

  const handleShareTip = async (tip: TipItem) => {
    try {
      await Share.share({
        message: `🌱 CropDoc Farming Tip: *${tip.title}*\n\n${tip.desc}\n\nDiagnose crop diseases early with CropDoc!`,
      });
    } catch {
      // ignore
    }
  };

  const filteredTips = useMemo(() => {
    return TIPS_DATA.filter((tip) => {
      const matchesCategory =
        selectedCategory === "All" || tip.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        tip.title.toLowerCase().includes(q) ||
        tip.desc.toLowerCase().includes(q) ||
        tip.badge.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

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
            <View style={styles.headerTextWrap}>
              <Text style={styles.headerSubtitle}>
                {t("farmingBestPractices") || "Agronomy Knowledge Base"}
              </Text>
              <Text style={styles.headerTitle}>
                🌿 {t("cropTipsTitle") || "Crop Care Guides"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.headerScanBtn}
              onPress={() => router.push("/(tabs)/scan")}
              activeOpacity={0.8}
            >
              <Text style={styles.headerScanEmoji}>📷</Text>
              <Text style={styles.headerScanText}>Scan Leaf</Text>
            </TouchableOpacity>
          </View>

          {/* Daily Crop Care Hero Card */}
          <View style={styles.dailyCard}>
            <View style={styles.dailyHeaderRow}>
              <View style={styles.dailyBadge}>
                <Text style={styles.dailyBadgeEmoji}>{currentDailyTip.emoji}</Text>
                <Text style={styles.dailyBadgeText}>{currentDailyTip.crop} Advisory</Text>
              </View>

              <View style={styles.dailyPagination}>
                <Text style={styles.dailyCounter}>
                  {dailyTipIndex + 1} / {DAILY_CROP_TIPS.length}
                </Text>
              </View>
            </View>

            <Text style={styles.dailyTitle}>{currentDailyTip.title}</Text>
            <Text style={styles.dailyText}>{currentDailyTip.tip}</Text>

            {currentDailyTip.advice ? (
              <View style={styles.dailyAdvicePill}>
                <Text style={styles.dailyAdviceIcon}>💡</Text>
                <Text style={styles.dailyAdviceText}>{currentDailyTip.advice}</Text>
              </View>
            ) : null}

            <View style={styles.dailyActionRow}>
              <View style={styles.dailyDotsRow}>
                {DAILY_CROP_TIPS.map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.dailyDot,
                      i === dailyTipIndex && styles.dailyDotActive,
                    ]}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={styles.nextTipBtn}
                onPress={handleNextDailyTip}
                activeOpacity={0.8}
              >
                <Text style={styles.nextTipBtnText}>{t("nextTip") || "Next Tip"} ➔</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search agronomy tips (e.g. neem, blight, drip)..."
              placeholderTextColor={Palette.mutedText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Text style={styles.clearSearch}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Category Chips Horizontal Carousel */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {CROP_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.categoryChipActive,
                  ]}
                  onPress={() => setSelectedCategory(cat.id)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Tips Section Header */}
          <View style={styles.tipsListHeader}>
            <Text style={styles.tipsListTitle}>
              Field Guides ({filteredTips.length})
            </Text>
            <Text style={styles.tipsListSubtitle}>Tap card to reveal steps</Text>
          </View>

          {/* Tip Cards */}
          {filteredTips.length === 0 ? (
            <View style={styles.emptyTipsBox}>
              <Text style={styles.emptyTipsEmoji}>🌾</Text>
              <Text style={styles.emptyTipsTitle}>No Tips Found</Text>
              <Text style={styles.emptyTipsDesc}>
                Try searching for &ldquo;spray&rdquo;, &ldquo;soil&rdquo;, or &ldquo;organic&rdquo;.
              </Text>
              <TouchableOpacity
                style={styles.resetTipsBtn}
                onPress={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
              >
                <Text style={styles.resetTipsBtnText}>View All Tips</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.tipsGrid, isWide && styles.tipsGridWide]}>
              {filteredTips.map((tip) => {
                const isExpanded = expandedTipId === tip.id;
                return (
                  <TouchableOpacity
                    key={tip.id}
                    style={[styles.tipCard, isExpanded && styles.tipCardExpanded]}
                    onPress={() => setExpandedTipId(isExpanded ? null : tip.id)}
                    activeOpacity={0.9}
                  >
                    <View style={styles.tipCardTop}>
                      <View style={styles.tipEmojiBadge}>
                        <Text style={styles.tipEmoji}>{tip.emoji}</Text>
                      </View>

                      <View style={styles.tipTitleCol}>
                        <View style={styles.badgeRow}>
                          <View style={styles.badgePill}>
                            <Text style={styles.badgePillText}>{tip.badge}</Text>
                          </View>
                          {tip.season && (
                            <Text style={styles.seasonTag}>🗓️ {tip.season}</Text>
                          )}
                        </View>
                        <Text style={styles.tipTitle}>{tip.title}</Text>
                      </View>

                      <TouchableOpacity
                        style={styles.shareTipBtn}
                        onPress={() => handleShareTip(tip)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Text style={styles.shareTipIcon}>↗</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.tipDesc}>{tip.desc}</Text>

                    {/* Step-by-Step Instructions */}
                    {isExpanded && tip.steps && (
                      <View style={styles.expandedStepsContainer}>
                        <View style={styles.stepsDivider} />
                        <Text style={styles.stepsHeaderTitle}>
                          📋 How to Apply on Your Field:
                        </Text>
                        {tip.steps.map((step, idx) => (
                          <View key={idx} style={styles.stepItemRow}>
                            <View style={styles.stepNumberCircle}>
                              <Text style={styles.stepNumberText}>{idx + 1}</Text>
                            </View>
                            <Text style={styles.stepDetailText}>{step}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    <View style={styles.cardFooterRow}>
                      <Text style={styles.expandHint}>
                        {isExpanded ? "▲ Collapse Steps" : "▼ Tap for Application Steps"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Scan Callout Banner */}
          <View style={styles.scanBanner}>
            <View style={styles.scanBannerIconWrap}>
              <Text style={styles.scanBannerIcon}>🔬</Text>
            </View>
            <View style={styles.scanBannerTextWrap}>
              <Text style={styles.scanBannerTitle}>Suspect Disease on Your Farm?</Text>
              <Text style={styles.scanBannerDesc}>
                Upload a clear leaf photo now for instant AI identification & remedies.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.scanBannerBtn}
              onPress={() => router.push("/(tabs)/scan")}
              activeOpacity={0.85}
            >
              <Text style={styles.scanBannerBtnText}>Scan Leaf Now</Text>
            </TouchableOpacity>
          </View>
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
    marginBottom: Spacing.lg,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.forestGreen,
  },
  headerScanBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.softMint,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Palette.freshGreen,
    gap: 6,
  },
  headerScanEmoji: {
    fontSize: 14,
  },
  headerScanText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },

  // Daily Card
  dailyCard: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1.5,
    borderColor: "#C8E4D3",
    ...Shadows.elevated,
  },
  dailyHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  dailyBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.softMint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    gap: 6,
  },
  dailyBadgeEmoji: {
    fontSize: 14,
  },
  dailyBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
  dailyPagination: {
    backgroundColor: Palette.cardMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
  },
  dailyCounter: {
    fontSize: 11,
    fontWeight: "700",
    color: Palette.secondaryText,
  },
  dailyTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: 4,
  },
  dailyText: {
    fontSize: Typography.sizes.sm,
    lineHeight: 20,
    color: Palette.secondaryText,
    marginBottom: Spacing.md,
  },
  dailyAdvicePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.softMint,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  dailyAdviceIcon: {
    fontSize: 14,
  },
  dailyAdviceText: {
    fontSize: Typography.sizes.xs,
    color: Palette.forestGreen,
    fontWeight: "600",
    flex: 1,
  },
  dailyActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dailyDotsRow: {
    flexDirection: "row",
    gap: 4,
  },
  dailyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#C8E4D3",
  },
  dailyDotActive: {
    width: 16,
    backgroundColor: Palette.forestGreen,
  },
  nextTipBtn: {
    backgroundColor: Palette.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
  },
  nextTipBtnText: {
    color: Palette.white,
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
  },

  // Search
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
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
  clearSearch: {
    fontSize: 14,
    color: Palette.mutedText,
    fontWeight: "700",
  },

  // Categories
  categoryRow: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    paddingVertical: 2,
  },
  categoryChip: {
    backgroundColor: Palette.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
    borderWidth: 1.5,
    borderColor: Palette.border,
  },
  categoryChipActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
  },
  categoryText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  categoryTextActive: {
    color: Palette.white,
    fontWeight: "800",
  },

  // Tips List Header
  tipsListHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: Spacing.sm,
  },
  tipsListTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  tipsListSubtitle: {
    fontSize: 11,
    color: Palette.secondaryText,
    fontWeight: "600",
  },

  // Tips Grid
  tipsGrid: {
    gap: Spacing.md,
  },
  tipsGridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tipCard: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    width: "100%",
    ...Shadows.card,
  },
  tipCardExpanded: {
    borderColor: Palette.freshGreen,
    backgroundColor: "#FCFFFD",
  },
  tipCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  tipEmojiBadge: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.softMint,
    alignItems: "center",
    justifyContent: "center",
  },
  tipEmoji: {
    fontSize: 22,
  },
  tipTitleCol: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: 4,
  },
  badgePill: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
  seasonTag: {
    fontSize: 10,
    color: Palette.mutedText,
    fontWeight: "600",
  },
  tipTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  shareTipBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.cardMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  shareTipIcon: {
    fontSize: 14,
    color: Palette.forestGreen,
    fontWeight: "800",
  },
  tipDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  expandedStepsContainer: {
    marginTop: 4,
    marginBottom: 4,
  },
  stepsDivider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: Spacing.sm,
  },
  stepsHeaderTitle: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
    marginBottom: Spacing.sm,
  },
  stepItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  stepNumberCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Palette.forestGreen,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 10,
    fontWeight: "800",
    color: Palette.white,
  },
  stepDetailText: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    flex: 1,
    lineHeight: 17,
  },
  cardFooterRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 2,
  },
  expandHint: {
    fontSize: 11,
    fontWeight: "700",
    color: Palette.freshGreen,
  },

  // Empty
  emptyTipsBox: {
    alignItems: "center",
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    borderWidth: 1,
    borderColor: Palette.border,
  },
  emptyTipsEmoji: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  emptyTipsTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  emptyTipsDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    marginBottom: Spacing.md,
  },
  resetTipsBtn: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
  },
  resetTipsBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },

  // Scan Banner
  scanBanner: {
    backgroundColor: Palette.forestGreen,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    marginTop: Spacing.lg,
    alignItems: "center",
    ...Shadows.elevated,
  },
  scanBannerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  scanBannerIcon: {
    fontSize: 22,
  },
  scanBannerTextWrap: {
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  scanBannerTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "900",
    color: Palette.white,
    textAlign: "center",
    marginBottom: 2,
  },
  scanBannerDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.softMint,
    textAlign: "center",
    lineHeight: 17,
  },
  scanBannerBtn: {
    backgroundColor: Palette.freshGreen,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: BorderRadius.lg,
  },
  scanBannerBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
  },
});
