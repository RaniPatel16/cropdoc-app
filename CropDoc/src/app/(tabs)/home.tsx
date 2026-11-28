/**
 * CropDoc - Home Dashboard Screen
 * 
 * The central hub of the application:
 * 1. Personalized header with user's name, time-based greeting, avatar, and language selector.
 * 2. Hero banner with prominent "Scan Your Crop" CTA.
 * 3. Quick Action shortcuts (Scan, History, Saved Diseases, Reports).
 * 4. Supported Crops horizontal carousel.
 * 5. Daily Crop Care advisory tips.
 * 6. Recent Scan History preview card.
 * 7. Slide-in navigation drawer for profile, settings, and external resources.
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  Alert,
  Platform,
  Image,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useLanguage, LanguageCode } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import {
  getScanHistory,
  getSavedDiseases,
  getPdfReports,
  HistoryRecord,
} from "../../services/storageService";
import { SUPPORTED_CROPS } from "../../constants/crops";
import { useResponsive } from "../../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../../constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.8, 330);

export default function HomeScreen() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const { isDesktop, isTablet, isWide } = useResponsive();

  // Dynamic Greeting
  const [greeting, setGreeting] = useState("Hello");
  const [recentScans, setRecentScans] = useState<HistoryRecord[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [reportsCount, setReportsCount] = useState(0);

  // Side Drawer & Language Modal State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langModalVisible, setLangModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Screen Entrance Animation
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

  // Time-based greeting
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  // Load real data from storage
  const loadDashboardData = async () => {
    try {
      const [historyList, savedList, reportsList] = await Promise.all([
        getScanHistory(),
        getSavedDiseases(),
        getPdfReports(),
      ]);
      setRecentScans(historyList.slice(0, 3));
      setSavedCount(savedList.length);
      setReportsCount(reportsList.length);
    } catch (err) {
      console.log("Error loading dashboard data:", err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const handleLogout = () => {
    closeDrawer(() => {
      if (Platform.OS === "web") {
        const confirmed = window.confirm(
          t("logoutConfirm") || "Are you sure you want to log out from CropDoc?"
        );
        if (confirmed) {
          logout().then(() => router.replace("/welcome"));
        }
      } else {
        Alert.alert(
          t("logout") || "Log Out",
          t("logoutConfirm") || "Are you sure you want to log out from CropDoc?",
          [
            { text: t("cancelBtn") || "Cancel", style: "cancel" },
            {
              text: t("logout") || "Log Out",
              style: "destructive",
              onPress: async () => {
                await logout();
                router.replace("/welcome");
              },
            },
          ]
        );
      }
    });
  };

  const openDrawer = () => {
    setDrawerOpen(true);
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeDrawer = (navigateCallback?: () => void) => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setDrawerOpen(false);
      if (navigateCallback) navigateCallback();
    });
  };

  const handleSelectLanguage = async (code: LanguageCode) => {
    await setLanguage(code);
    setLangModalVisible(false);
  };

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
            <View style={styles.headerLeft}>
              <TouchableOpacity
                style={styles.drawerToggleBtn}
                onPress={openDrawer}
                activeOpacity={0.7}
              >
                <Text style={styles.drawerToggleIcon}>☰</Text>
              </TouchableOpacity>

              <View style={styles.brandRow}>
                <View style={styles.brandBadge}>
                  <Image
                    source={require("../../../assets/images/cropdoc-logo.png")}
                    style={styles.brandLogoImage}
                    resizeMode="contain"
                  />
                </View>
                <View>
                  <Text style={styles.greetingText}>
                    {greeting}, {user?.name ? user.name.split(" ")[0] : "Farmer"} 👋
                  </Text>
                  <Text style={styles.appName}>CropDoc</Text>
                </View>
              </View>
            </View>

            <View style={styles.headerRight}>
              {/* Language Switcher Button */}
              <TouchableOpacity
                style={styles.langPill}
                onPress={() => setLangModalVisible(true)}
                activeOpacity={0.75}
              >
                <Text style={styles.langPillText}>
                  🌐 {language === "en" ? "EN" : language === "hi" ? "HI" : "GU"}
                </Text>
              </TouchableOpacity>

              {/* Profile Avatar Button */}
              <TouchableOpacity
                style={styles.profileAvatar}
                onPress={() => router.push("/profile")}
                activeOpacity={0.75}
              >
                <Text style={styles.profileAvatarText}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : "🌾"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero Section */}
          <View style={styles.heroCard}>
            <View style={styles.heroContent}>
              <View style={styles.heroBadgePill}>
                <Text style={styles.heroBadgeText}>{t("aiDiagnosis") || "AI Precision Disease Doctor"}</Text>
              </View>
              <Text style={styles.heroTitle}>
                {t("heroTitle") || "Your crops deserve better care."}
              </Text>
              <Text style={styles.heroSubtitle}>
                {t("heroSubtitle") || "Detect crop diseases early and get helpful treatment guidance."}
              </Text>

              <TouchableOpacity
                style={styles.heroScanBtn}
                onPress={() => router.push("/(tabs)/scan")}
                activeOpacity={0.88}
              >
                <Text style={styles.heroScanBtnEmoji}>📷</Text>
                <Text style={styles.heroScanBtnText}>
                  {t("scanYourCrop") || "Scan Your Crop"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Actions (4 Cards) */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>{t("quickActions") || "Quick Actions"}</Text>
            <Text style={styles.sectionSubtitle}>{t("farmManagement") || "Essential farm management"}</Text>
          </View>

          <View style={[styles.quickActionsGrid, isWide && styles.quickActionsGridWide]}>
            {/* 1. Scan Crop */}
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push("/(tabs)/scan")}
              activeOpacity={0.85}
            >
              <View style={[styles.quickActionIconWrap, { backgroundColor: Palette.lightGreen }]}>
                <Text style={styles.quickActionEmoji}>📷</Text>
              </View>
              <Text style={styles.quickActionTitle}>{t("tabScan") || "Scan Crop"}</Text>
              <Text style={styles.quickActionDesc}>{t("scanCropDesc") || "Diagnose leaf disease"}</Text>
            </TouchableOpacity>

            {/* 2. Diagnosis History */}
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push("/(tabs)/history")}
              activeOpacity={0.85}
            >
              <View style={[styles.quickActionIconWrap, { backgroundColor: "#EAF2F8" }]}>
                <Text style={styles.quickActionEmoji}>📋</Text>
              </View>
              <Text style={styles.quickActionTitle}>{t("diagnosisHistory") || "Diagnosis History"}</Text>
              <Text style={styles.quickActionDesc}>
                {recentScans.length > 0 ? `${recentScans.length} recent records` : (t("pastScans") || "Review past scans")}
              </Text>
            </TouchableOpacity>

            {/* 3. Disease Library */}
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push("/saved-diseases")}
              activeOpacity={0.85}
            >
              <View style={[styles.quickActionIconWrap, { backgroundColor: "#FEF9E7" }]}>
                <Text style={styles.quickActionEmoji}>⭐</Text>
              </View>
              <Text style={styles.quickActionTitle}>{t("diseaseLibrary") || "Disease Library"}</Text>
              <Text style={styles.quickActionDesc}>
                {savedCount > 0 ? `${savedCount} bookmarked` : (t("treatmentAdvice") || "Remedies & prevention")}
              </Text>
            </TouchableOpacity>

            {/* 4. Saved Reports */}
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push("/reports")}
              activeOpacity={0.85}
            >
              <View style={[styles.quickActionIconWrap, { backgroundColor: "#F4ECF7" }]}>
                <Text style={styles.quickActionEmoji}>📄</Text>
              </View>
              <Text style={styles.quickActionTitle}>{t("savedReports") || "Saved Reports"}</Text>
              <Text style={styles.quickActionDesc}>
                {reportsCount > 0 ? `${reportsCount} PDF files` : "Export & share PDF"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Supported Crops Horizontal Selector - Guaranteed Visible */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>{t("supportedCrops") || "Supported Crops"}</Text>
            <Text style={styles.sectionSubtitle}>{t("tapCropToScan") || "Tap crop to scan"}</Text>
          </View>

          <View style={styles.cropsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cropsScrollRow}
            >
              {SUPPORTED_CROPS.map((cropItem) => (
                <TouchableOpacity
                  key={cropItem.name}
                  style={styles.cropChip}
                  onPress={() =>
                    router.push({
                      pathname: "/(tabs)/scan",
                      params: { initialCrop: cropItem.name },
                    })
                  }
                  activeOpacity={0.8}
                >
                  <Text style={styles.cropChipEmoji}>{cropItem.emoji}</Text>
                  <Text style={styles.cropChipName}>{cropItem.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Responsive Two-Column Section: Daily Care & Recent Scans */}
          <View style={[styles.splitSection, isWide && styles.splitSectionWide]}>
            {/* Daily Crop Care */}
            <View style={[styles.splitCol, isWide && styles.splitColWide]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>{t("dailyCropCare") || "Daily Crop Care"}</Text>
                <TouchableOpacity
                  onPress={() => router.push("/(tabs)/tips")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.seeAllText}>{t("exploreMore") || "Explore More ➔"}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dailyTipCard}>
                <View style={styles.dailyTipHeader}>
                  <View style={styles.dailyTipBadge}>
                    <Text style={styles.dailyTipBadgeText}>🌾 {t("farmerAdvisory") || "Farmer Advisory"}</Text>
                  </View>
                  <Text style={styles.dailyTipSeason}>{t("seasonalGuide") || "Seasonal Guide"}</Text>
                </View>

                <Text style={styles.dailyTipTitle}>Neem Oil Foliar Barrier</Text>
                <Text style={styles.dailyTipDesc}>
                  Spray diluted cold-pressed neem oil (5ml/L) at dusk once every 10 days.
                  It deters aphids, mites, and stops mild fungal spore germination without harming beneficial bees.
                </Text>

                <TouchableOpacity
                  style={styles.dailyTipActionBtn}
                  onPress={() => router.push("/(tabs)/tips")}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dailyTipActionText}>{t("exploreMore") || "Read More Practical Guides ➔"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Recent Diagnosis (Real Records) */}
            <View style={[styles.splitCol, isWide && styles.splitColWide]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>{t("recentDiagnosis") || "Recent Diagnosis"}</Text>
                {recentScans.length > 0 && (
                  <TouchableOpacity
                    onPress={() => router.push("/(tabs)/history")}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.seeAllText}>{t("allRecords") || "All Records ➔"}</Text>
                  </TouchableOpacity>
                )}
              </View>

              {recentScans.length === 0 ? (
                <View style={styles.emptyRecentCard}>
                  <Text style={styles.emptyRecentEmoji}>🍃</Text>
                  <Text style={styles.emptyRecentTitle}>{t("noScansYet") || "No Scans Yet"}</Text>
                  <Text style={styles.emptyRecentDesc}>
                    {t("noScansDesc") ||
                      "When you analyze a crop leaf with the camera, your diagnosis records will appear here."}
                  </Text>
                  <TouchableOpacity
                    style={styles.emptyScanBtn}
                    onPress={() => router.push("/(tabs)/scan")}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.emptyScanBtnText}>{t("takeFirstScan") || "Take Your First Scan"}</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.recentList}>
                  {recentScans.map((scan) => {
                    const isHealthy = scan.disease.toLowerCase() === "healthy";
                    return (
                      <TouchableOpacity
                        key={scan.id}
                        style={styles.recentItemCard}
                        onPress={() =>
                          router.push({
                            pathname: "/result",
                            params: {
                              imageUri: scan.imageUri || undefined,
                              isPlantLeaf: "true",
                              crop: scan.crop,
                              disease: scan.disease,
                              confidence: scan.confidence.toString(),
                              diagnosisStatus: isHealthy ? "healthy" : "identified",
                            },
                          })
                        }
                        activeOpacity={0.85}
                      >
                        <View style={styles.recentThumbBox}>
                          {scan.imageUri ? (
                            <Image
                              source={{ uri: scan.imageUri }}
                              style={styles.recentThumb}
                            />
                          ) : (
                            <Text style={styles.recentThumbEmoji}>
                              {isHealthy ? "🌿" : "🍂"}
                            </Text>
                          )}
                        </View>

                        <View style={styles.recentInfoBox}>
                          <View style={styles.recentTopRow}>
                            <Text style={styles.recentCropTag}>🌿 {scan.crop}</Text>
                            <Text style={styles.recentDateText}>{scan.date}</Text>
                          </View>
                          <Text style={styles.recentDiseaseName} numberOfLines={1}>
                            {scan.disease}
                          </Text>
                          <Text
                            style={[
                              styles.recentConfidenceText,
                              { color: isHealthy ? Palette.success : Palette.warning },
                            ]}
                          >
                            {isHealthy ? (t("healthyLeaf") || "Healthy Leaf") : `${scan.confidence}% ${t("confidenceLabel") || "Confidence"}`}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Language Picker Modal */}
      <Modal
        visible={langModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setLangModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalDialog}>
                <Text style={styles.modalTitle}>{t("chooseLanguage") || "Choose Language"}</Text>
                <Text style={styles.modalSubtitle}>
                  Select your preferred language for the interface.
                </Text>

                <TouchableOpacity
                  style={[
                    styles.langOptionBtn,
                    language === "en" && styles.langOptionBtnActive,
                  ]}
                  onPress={() => handleSelectLanguage("en")}
                >
                  <Text style={styles.langOptionFlag}>🌐</Text>
                  <View style={styles.langOptionTextWrap}>
                    <Text style={styles.langOptionTitle}>English</Text>
                    <Text style={styles.langOptionSub}>Default interface</Text>
                  </View>
                  {language === "en" && <Text style={styles.checkIcon}>✓</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.langOptionBtn,
                    language === "hi" && styles.langOptionBtnActive,
                  ]}
                  onPress={() => handleSelectLanguage("hi")}
                >
                  <Text style={styles.langOptionFlag}>🇮🇳</Text>
                  <View style={styles.langOptionTextWrap}>
                    <Text style={styles.langOptionTitle}>हिंदी</Text>
                    <Text style={styles.langOptionSub}>Hindi</Text>
                  </View>
                  {language === "hi" && <Text style={styles.checkIcon}>✓</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.langOptionBtn,
                    language === "gu" && styles.langOptionBtnActive,
                  ]}
                  onPress={() => handleSelectLanguage("gu")}
                >
                  <Text style={styles.langOptionFlag}>🇮🇳</Text>
                  <View style={styles.langOptionTextWrap}>
                    <Text style={styles.langOptionTitle}>ગુજરાતી</Text>
                    <Text style={styles.langOptionSub}>Gujarati</Text>
                  </View>
                  {language === "gu" && <Text style={styles.checkIcon}>✓</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.closeModalBtn}
                  onPress={() => setLangModalVisible(false)}
                >
                  <Text style={styles.closeModalBtnText}>{t("cancelBtn") || "Close"}</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Side Navigation Drawer */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="none"
        onRequestClose={() => closeDrawer()}
      >
        <View style={styles.drawerModalRoot}>
          <TouchableWithoutFeedback onPress={() => closeDrawer()}>
            <Animated.View style={[styles.drawerBackdrop, { opacity: fadeAnim }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.drawerContainer,
              { transform: [{ translateX: slideAnim }] },
            ]}
          >
            {/* Drawer Header */}
            <View style={styles.drawerHeader}>
              <View style={styles.drawerBrandRow}>
                <View style={styles.drawerBrandBadge}>
                  <Image
                    source={require("../../../assets/images/cropdoc-logo.png")}
                    style={styles.brandLogoImage}
                    resizeMode="contain"
                  />
                </View>
                <View>
                  <Text style={styles.drawerBrandName}>CropDoc</Text>
                  <Text style={styles.drawerBrandSubtitle}>{t("appNameSub") || "Smart Agriculture"}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => closeDrawer()}>
                <Text style={styles.drawerCloseIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* User Profile Mini Banner */}
            <View style={styles.drawerUserBanner}>
              <View style={styles.drawerUserAvatar}>
                <Text style={styles.drawerUserAvatarText}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : "🌾"}
                </Text>
              </View>
              <View style={styles.drawerUserTextBox}>
                <Text style={styles.drawerUserName}>
                  {user?.name || "Farmer User"}
                </Text>
                <Text style={styles.drawerUserEmail} numberOfLines={1}>
                  {user?.email || "Signed in"}
                </Text>
              </View>
            </View>

            {/* Navigation Links */}
            <ScrollView showsVerticalScrollIndicator={false} style={styles.drawerNavList}>
              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/(tabs)/home"))}
              >
                <Text style={styles.drawerNavEmoji}>🏠</Text>
                <Text style={styles.drawerNavText}>{t("tabHome") || "Home"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/(tabs)/scan"))}
              >
                <Text style={styles.drawerNavEmoji}>📷</Text>
                <Text style={styles.drawerNavText}>{t("tabScan") || "Scan Crop Leaf"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/(tabs)/history"))}
              >
                <Text style={styles.drawerNavEmoji}>📋</Text>
                <Text style={styles.drawerNavText}>{t("tabHistory") || "Diagnosis History"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/saved-diseases"))}
              >
                <Text style={styles.drawerNavEmoji}>⭐</Text>
                <Text style={styles.drawerNavText}>{t("diseaseLibrary") || "Disease Library"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/reports"))}
              >
                <Text style={styles.drawerNavEmoji}>📄</Text>
                <Text style={styles.drawerNavText}>{t("savedReports") || "Saved PDF Reports"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/(tabs)/tips"))}
              >
                <Text style={styles.drawerNavEmoji}>💡</Text>
                <Text style={styles.drawerNavText}>{t("tabTips") || "Crop Care Guides"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/profile"))}
              >
                <Text style={styles.drawerNavEmoji}>👤</Text>
                <Text style={styles.drawerNavText}>{t("tabProfile") || "Farmer Profile"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.drawerNavItem}
                onPress={() => closeDrawer(() => router.push("/settings"))}
              >
                <Text style={styles.drawerNavEmoji}>⚙️</Text>
                <Text style={styles.drawerNavText}>{t("tabSettings") || "Settings & Language"}</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Logout CTA */}
            <View style={styles.drawerFooter}>
              <TouchableOpacity
                style={styles.drawerLogoutBtn}
                onPress={handleLogout}
                activeOpacity={0.8}
              >
                <Text style={styles.drawerLogoutEmoji}>🚪</Text>
                <Text style={styles.drawerLogoutText}>{t("logout") || "Log Out"}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.appBackground,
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

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  drawerToggleBtn: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.cardBackground,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.subtle,
  },
  drawerToggleIcon: {
    fontSize: 20,
    color: Palette.darkGreen,
    fontWeight: "800",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  brandBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Palette.cardBackground,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Palette.border,
  },
  brandLogoImage: {
    width: "100%",
    height: "100%",
  },
  greetingText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  appName: {
    fontSize: Typography.sizes.md,
    fontWeight: "900",
    color: Palette.darkGreen,
    letterSpacing: -0.2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.lightGreen,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
    ...Shadows.subtle,
  },
  langPillText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  profileAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.darkGreen,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.card,
  },
  profileAvatarText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.white,
  },

  // Hero Section
  heroCard: {
    backgroundColor: Palette.darkGreen,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    marginBottom: Spacing["2xl"],
    ...Shadows.elevated,
  },
  heroContent: {
    alignItems: "flex-start",
  },
  heroBadgePill: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    marginBottom: Spacing.md,
  },
  heroBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.lightGreen,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: Typography.sizes["2xl"],
    fontWeight: "900",
    color: Palette.white,
    marginBottom: Spacing.xs,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    fontSize: Typography.sizes.base,
    color: Palette.pastelGreen,
    marginBottom: Spacing.xl,
    lineHeight: 22,
    maxWidth: 580,
  },
  heroScanBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.primaryGreen,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  heroScanBtnEmoji: {
    fontSize: 20,
  },
  heroScanBtnText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.white,
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  seeAllText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.activeGreen,
  },

  // Quick Actions Grid
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  quickActionsGridWide: {
    flexWrap: "nowrap",
  },
  quickActionCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  quickActionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  quickActionEmoji: {
    fontSize: 22,
  },
  quickActionTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  quickActionDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },

  // Supported Crops Scroll
  cropsContainer: {
    minHeight: 52,
    marginBottom: Spacing["2xl"],
  },
  cropsScrollRow: {
    gap: Spacing.sm,
    paddingVertical: 4,
  },
  cropChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.cardBackground,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BorderRadius.pill,
    borderWidth: 1.5,
    borderColor: Palette.border,
    gap: 8,
    ...Shadows.subtle,
  },
  cropChipEmoji: {
    fontSize: 18,
  },
  cropChipName: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },

  // Split section (Daily Care & Recent Diagnosis)
  splitSection: {
    gap: Spacing.xl,
  },
  splitSectionWide: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  splitCol: {
    width: "100%",
  },
  splitColWide: {
    flex: 1,
  },

  // Daily Crop Care Card
  dailyTipCard: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  dailyTipHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  dailyTipBadge: {
    backgroundColor: Palette.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  dailyTipBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  dailyTipSeason: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  dailyTipTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  dailyTipDesc: {
    fontSize: Typography.sizes.sm,
    color: Palette.secondaryText,
    lineHeight: 21,
    marginBottom: Spacing.lg,
  },
  dailyTipActionBtn: {
    alignSelf: "flex-start",
  },
  dailyTipActionText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.activeGreen,
  },

  // Recent Diagnosis Section
  recentList: {
    gap: Spacing.md,
  },
  recentItemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: Spacing.md,
    ...Shadows.subtle,
  },
  recentThumbBox: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.lightGreen,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  recentThumb: {
    width: "100%",
    height: "100%",
  },
  recentThumbEmoji: {
    fontSize: 26,
  },
  recentInfoBox: {
    flex: 1,
  },
  recentTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  recentCropTag: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.darkGreen,
  },
  recentDateText: {
    fontSize: 10,
    color: Palette.secondaryText,
  },
  recentDiseaseName: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  recentConfidenceText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
  },

  // Empty Recent Scans
  emptyRecentCard: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.subtle,
  },
  emptyRecentEmoji: {
    fontSize: 36,
    marginBottom: Spacing.sm,
  },
  emptyRecentTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  emptyRecentDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.lg,
    maxWidth: 280,
  },
  emptyScanBtn: {
    backgroundColor: Palette.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
  },
  emptyScanBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
  },

  // Language Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  modalDialog: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    ...Shadows.elevated,
  },
  modalTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    marginBottom: Spacing.xl,
  },
  langOptionBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
    marginBottom: Spacing.md,
    backgroundColor: Palette.cardBackground,
  },
  langOptionBtnActive: {
    borderColor: Palette.primaryGreen,
    backgroundColor: Palette.lightGreen,
  },
  langOptionFlag: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  langOptionTextWrap: {
    flex: 1,
  },
  langOptionTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  langOptionSub: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },
  checkIcon: {
    fontSize: 18,
    fontWeight: "900",
    color: Palette.primaryGreen,
  },
  closeModalBtn: {
    alignItems: "center",
    paddingVertical: Spacing.md,
    marginTop: Spacing.xs,
  },
  closeModalBtnText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.secondaryText,
  },

  // Drawer styles
  drawerModalRoot: {
    flex: 1,
    flexDirection: "row",
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  drawerContainer: {
    width: DRAWER_WIDTH,
    height: "100%",
    backgroundColor: Palette.cardBackground,
    paddingTop: Platform.OS === "android" ? 40 : 20,
    ...Shadows.elevated,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  drawerBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  drawerBrandBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.cardBackground,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Palette.border,
  },
  drawerBrandName: {
    fontSize: Typography.sizes.base,
    fontWeight: "900",
    color: Palette.darkGreen,
  },
  drawerBrandSubtitle: {
    fontSize: 10,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  drawerCloseIcon: {
    fontSize: 20,
    color: Palette.secondaryText,
    padding: 6,
  },
  drawerUserBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.lightGreen,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  drawerUserAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerUserAvatarText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.white,
  },
  drawerUserTextBox: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  drawerUserEmail: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },
  drawerNavList: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  drawerNavItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: 4,
    gap: Spacing.md,
  },
  drawerNavEmoji: {
    fontSize: 18,
  },
  drawerNavText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  drawerFooter: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  drawerLogoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FDF2F2",
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  drawerLogoutEmoji: {
    fontSize: 16,
  },
  drawerLogoutText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.error,
  },
});
