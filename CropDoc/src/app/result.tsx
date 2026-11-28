/**
 * CropDoc - Diagnosis Result Screen
 * 
 * Displays the complete diagnostic evaluation for a scanned leaf:
 * 1. Leaf Image preview with plant health status.
 * 2. Disease Identification and AI Confidence estimate with animated progress bar.
 * 3. Verified Agronomy Database cross-referencing.
 * 4. Interactive Tabs: Remedies/Treatment, Observed Symptoms, Prevention, Causes/Weather.
 * 5. Action Dock: Download PDF Agronomy Report, Share via WhatsApp, Native Share, Save to Library.
 * 6. Multi-Platform Responsive Design: adapts between mobile single-column and desktop/tablet 2-column split.
 */

import React, { useEffect, useState, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Animated,
  Platform,
  Share,
  Linking,
  Dimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { API_CONFIG } from "../services/apiConfig";
import {
  isDiseaseSaved,
  saveFavoriteDisease,
  removeFavoriteDisease,
  generateSavedDiseaseId,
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

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface DiseaseInfo {
  name: string;
  crop: string;
  description: string;
  symptoms: string[];
  causes: string[];
  prevention: string[];
  treatment: string[];
  sources: {
    organization: string;
    title: string;
    url?: string;
  }[];
  safetyNote?: string;
  verificationStatus: string;
}

type TabType = "all" | "treatment" | "symptoms" | "prevention" | "causes";

export default function ResultScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { isDesktop, isTablet, isWide } = useResponsive();

  const {
    imageUri,
    isPlantLeaf,
    crop,
    disease,
    confidence,
    selectedCrop,
    description,
    symptoms,
    possibleCauses,
    conditions,
    prevention,
    treatment,
    diagnosisStatus,
    message,
  } = useLocalSearchParams<{
    imageUri?: string;
    isPlantLeaf?: string;
    crop?: string;
    disease?: string;
    confidence?: string;
    selectedCrop?: string;
    description?: string;
    symptoms?: string;
    possibleCauses?: string;
    conditions?: string;
    prevention?: string;
    treatment?: string;
    diagnosisStatus?: string;
    message?: string;
  }>();

  const [activeTab, setActiveTab] = useState<TabType>("all");

  const isNotLeaf =
    isPlantLeaf === "false" || diagnosisStatus === "not_a_leaf";

  const isNonAgri =
    diagnosisStatus === "non_agricultural_plant";

  const isHealthy =
    disease?.trim().toLowerCase() === "healthy" ||
    diagnosisStatus === "healthy";

  const isUncertain =
    diagnosisStatus === "uncertain" ||
    (!isNotLeaf && !isNonAgri && !isHealthy && !disease);

  const isIdentified =
    !isNotLeaf && !isNonAgri && !isHealthy && !isUncertain && Boolean(disease);

  const candidateCrop = (crop || selectedCrop || "").trim();

  const resolvedCrop =
    candidateCrop.toLowerCase() === "chili"
      ? "Chilli"
      : candidateCrop || (isUncertain ? "Agricultural Crop" : "Crop");

  const confidenceNumber = confidence ? Number(confidence) : 0;

  // Visual Entrance & Feedback Animations
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(16)).current;
  const meterAnim = useRef(new Animated.Value(0)).current;
  const toastAnim = useRef(new Animated.Value(-60)).current;
  const starScale = useRef(new Animated.Value(1)).current;

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    Animated.sequence([
      Animated.spring(toastAnim, {
        toValue: 20,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.delay(2400),
      Animated.timing(toastAnim, {
        toValue: -80,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => setToastMessage(null));
  };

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
      Animated.timing(meterAnim, {
        toValue: Math.min(100, Math.max(0, confidenceNumber)),
        duration: 850,
        useNativeDriver: false,
      }),
    ]).start();
  }, [confidenceNumber]);

  // Helper to parse JSON arrays safely
  const parseList = (value?: string | string[]): string[] => {
    if (!value) return [];
    const raw = Array.isArray(value) ? value[0] : value;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item) => typeof item === "string")
        : [];
    } catch {
      return [];
    }
  };

  const aiDescription =
    typeof description === "string" ? description.trim() : "";
  const aiSymptoms = parseList(symptoms);
  const aiPossibleCauses = parseList(possibleCauses);
  const aiConditions = parseList(conditions);
  const aiPrevention = parseList(prevention);
  const aiTreatment = parseList(treatment);

  // MongoDB disease information state
  const [diseaseInfo, setDiseaseInfo] = useState<DiseaseInfo | null>(null);
  const [loadingDisease, setLoadingDisease] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Check if current disease is bookmarked
  useEffect(() => {
    let active = true;
    if (isIdentified && resolvedCrop && disease) {
      isDiseaseSaved(resolvedCrop, disease).then((saved) => {
        if (active) setIsSaved(saved);
      });
    } else {
      setIsSaved(false);
    }
    return () => {
      active = false;
    };
  }, [isIdentified, resolvedCrop, disease]);

  const handleToggleFavorite = async () => {
    if (!resolvedCrop || !disease) return;
    const diseaseId = generateSavedDiseaseId(resolvedCrop, disease);

    // Subtle button pop animation
    Animated.sequence([
      Animated.timing(starScale, { toValue: 1.35, duration: 120, useNativeDriver: true }),
      Animated.spring(starScale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();

    if (isSaved) {
      await removeFavoriteDisease(diseaseId);
      setIsSaved(false);
      showToast("Removed from saved library");
    } else {
      const symptomsList =
        diseaseInfo?.symptoms && diseaseInfo.symptoms.length > 0
          ? diseaseInfo.symptoms
          : aiSymptoms;

      const success = await saveFavoriteDisease({
        id: diseaseId,
        crop: resolvedCrop,
        disease: disease.trim(),
        symptoms: symptomsList,
      });
      if (success) {
        setIsSaved(true);
        showToast("⭐ Added to saved disease library!");
      }
    }
  };

  // Generate & Share PDF Report
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await generateAndSharePdfReport({
        crop: resolvedCrop,
        disease: isHealthy ? "Healthy Leaf" : disease || "Uncertain Diagnosis",
        confidence: confidenceNumber,
        isHealthy,
        isIdentified,
        isVerified: Boolean(diseaseInfo && diseaseInfo.verificationStatus === "verified"),
        imageUri: imageUri || undefined,
        description: diseaseInfo?.description || aiDescription || undefined,
        symptoms:
          diseaseInfo?.symptoms && diseaseInfo.symptoms.length > 0
            ? diseaseInfo.symptoms
            : aiSymptoms,
        possibleCauses:
          diseaseInfo?.causes && diseaseInfo.causes.length > 0
            ? diseaseInfo.causes
            : aiPossibleCauses,
        conditions: aiConditions,
        prevention:
          diseaseInfo?.prevention && diseaseInfo.prevention.length > 0
            ? diseaseInfo.prevention
            : aiPrevention,
        treatment:
          diseaseInfo?.treatment && diseaseInfo.treatment.length > 0
            ? diseaseInfo.treatment
            : aiTreatment,
        sources: diseaseInfo?.sources,
        safetyNote: diseaseInfo?.safetyNote,
      });
      showToast("📄 PDF Agronomy Report Exported!");
    } catch (err) {
      console.log("PDF report error:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Share text diagnosis via native sheet
  const handleShareReport = async () => {
    try {
      await Share.share({
        message: `🌱 CropDoc Diagnosis Report\n\nCrop: ${resolvedCrop}\nStatus: ${
          isHealthy ? "Healthy Leaf" : disease || "Need Confirmation"
        }\nAI Confidence: ${confidenceNumber}%\n\nDiagnosed with CropDoc Smart Agriculture App.`,
      });
    } catch {
      // ignore
    }
  };

  // Direct Share via WhatsApp with structured agronomy advisory
  const handleShareWhatsApp = async () => {
    try {
      const conditionText = isHealthy
        ? "Healthy Leaf (No Pathogen Detected)"
        : disease || "Condition Needs Confirmation";
      const message = `🌱 *CropDoc Agronomy Health Report*\n\n🌾 *Crop:* ${resolvedCrop}\n🩺 *Detected Condition:* ${conditionText}\n🎯 *AI Confidence:* ${confidenceNumber}%\n\n💡 *Action:* Check recommended treatment protocols & safety guidance in CropDoc App.`;
      const encoded = encodeURIComponent(message);
      const whatsappUrl = `whatsapp://send?text=${encoded}`;
      const webUrl = `https://api.whatsapp.com/send?text=${encoded}`;

      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        await Linking.openURL(webUrl);
      }
    } catch {
      handleShareReport();
    }
  };

  // Fetch verified disease information from backend (non-blocking with fallback)
  useEffect(() => {
    let isMounted = true;

    async function fetchDiseaseDetails() {
      if (!isIdentified || !disease || !resolvedCrop) {
        setDiseaseInfo(null);
        setLoadingDisease(false);
        return;
      }

      try {
        setLoadingDisease(true);
        const encodedCrop = encodeURIComponent(resolvedCrop);
        const encodedDisease = encodeURIComponent(disease.trim());
        const endpoint = `/api/diseases/${encodedCrop}/${encodedDisease}`;

        const candidateUrls = [
          API_CONFIG.baseURL,
          ...API_CONFIG.fallbackURLs.filter((u) => u !== API_CONFIG.baseURL),
        ];

        let foundDisease: DiseaseInfo | null = null;

        for (const baseUrl of candidateUrls) {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000);
            const response = await fetch(`${baseUrl}${endpoint}`, {
              signal: controller.signal,
            });
            clearTimeout(timeoutId);

            if (response.ok) {
              const data = await response.json();
              if (data && data.success && data.disease) {
                foundDisease = data.disease;
                break;
              }
            }
          } catch {
            // Quietly try next candidate URL
          }
        }

        if (!isMounted) return;

        if (foundDisease) {
          setDiseaseInfo(foundDisease);
        }
      } catch {
        // Fall back seamlessly to AI agronomy diagnosis without error banner
      } finally {
        if (isMounted) {
          setLoadingDisease(false);
        }
      }
    }

    fetchDiseaseDetails();

    return () => {
      isMounted = false;
    };
  }, [isIdentified, resolvedCrop, disease]);

  const activeSymptoms =
    diseaseInfo?.symptoms && diseaseInfo.symptoms.length > 0
      ? diseaseInfo.symptoms
      : aiSymptoms;

  const activeTreatment =
    diseaseInfo?.treatment && diseaseInfo.treatment.length > 0
      ? diseaseInfo.treatment
      : aiTreatment;

  const activePrevention =
    diseaseInfo?.prevention && diseaseInfo.prevention.length > 0
      ? diseaseInfo.prevention
      : aiPrevention;

  const activeCauses =
    diseaseInfo?.causes && diseaseInfo.causes.length > 0
      ? diseaseInfo.causes
      : aiPossibleCauses;

  const activeDescription =
    diseaseInfo?.description || aiDescription;

  const meterWidthInterpolation = meterAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  const confidenceStatusLabel =
    confidenceNumber >= 80
      ? "High Confidence Assessment"
      : confidenceNumber >= 50
      ? "Moderate Confidence"
      : "Low Confidence - Field Confirmation Advised";

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Toast Feedback Notification */}
      {toastMessage && (
        <Animated.View
          style={[
            styles.toastContainer,
            { transform: [{ translateY: toastAnim }] },
          ]}
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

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
                {isNotLeaf
                  ? (t("analysisResultTitle") || "Analysis Result")
                  : (t("diagnosisResultTitle") || "Diagnosis Result")}
              </Text>
              <View style={styles.headerCropPill}>
                <Text style={styles.headerCropText}>🌱 {resolvedCrop}</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              {isIdentified && (
                <TouchableOpacity
                  style={[styles.headerIconBtn, isSaved && styles.headerIconBtnActive]}
                  onPress={handleToggleFavorite}
                  activeOpacity={0.7}
                >
                  <Animated.Text
                    style={[
                      styles.headerBtnEmoji,
                      { transform: [{ scale: starScale }] },
                    ]}
                  >
                    {isSaved ? "⭐" : "☆"}
                  </Animated.Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.headerIconBtn, styles.headerWhatsappBtn]}
                onPress={handleShareWhatsApp}
                activeOpacity={0.7}
              >
                <Text style={styles.headerBtnEmoji}>💬</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={handleShareReport}
                activeOpacity={0.7}
              >
                <Text style={styles.headerBtnEmoji}>↗</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Not A Leaf Banner */}
          {isNotLeaf && (
            <View style={styles.centeredStateWrapper}>
              <View style={styles.errorStateCard}>
                <View style={styles.stateIconCircle}>
                  <Text style={styles.stateEmoji}>❌</Text>
                </View>
                <Text style={styles.stateTitle}>{t("unableToAnalyze") || "Unable to Analyze Leaf"}</Text>
                <Text style={styles.stateDesc}>
                  {message ||
                    "The uploaded photo does not clearly show an agricultural crop leaf. Ensure the leaf fills the camera frame in natural daylight."}
                </Text>
                <TouchableOpacity
                  style={styles.tryAgainBtn}
                  onPress={() => router.push("/(tabs)/scan")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.tryAgainBtnText}>📷 {t("tryAgainBtn") || "Retake Photo"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Non Agri Plant Banner */}
          {isNonAgri && (
            <View style={styles.centeredStateWrapper}>
              <View style={styles.warningStateCard}>
                <View style={styles.stateIconCircle}>
                  <Text style={styles.stateEmoji}>🌾</Text>
                </View>
                <Text style={styles.stateTitle}>{t("nonAgriPlant") || "Non-Agricultural Plant"}</Text>
                <Text style={styles.stateDesc}>
                  {message ||
                    "This plant appears outside CropDoc's specialized field crop scope. CropDoc is trained for agricultural field crops and vegetables."}
                </Text>
                <TouchableOpacity
                  style={styles.tryAgainBtn}
                  onPress={() => router.push("/(tabs)/scan")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.tryAgainBtnText}>📷 {t("scanAgriLeafBtn") || "Scan Field Crop"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Identified or Healthy Case: FULLY RESPONSIVE TWO-COLUMN OR SINGLE-COLUMN LAYOUT */}
          {!isNotLeaf && !isNonAgri && (
            <View style={[styles.responsiveLayout, isWide && styles.responsiveLayoutWide]}>
              {/* LEFT COLUMN: Visuals & Diagnosis Summary */}
              <View style={[styles.columnLeft, isWide && styles.columnLeftWide]}>
                {/* Leaf Photo Preview Card */}
                {imageUri && (
                  <View style={[styles.imageCard, isWide && styles.imageCardWide]}>
                    <Image
                      source={{ uri: imageUri }}
                      style={[styles.scannedImage, isWide && styles.scannedImageWide]}
                      resizeMode="cover"
                    />
                    <View style={styles.imageGradientOverlay} />

                    <View style={styles.imageOverlayRow}>
                      <View
                        style={[
                          styles.imageBadge,
                          isHealthy ? styles.badgeHealthy : styles.badgeAlert,
                        ]}
                      >
                        <Text style={styles.imageBadgeText}>
                          {isHealthy
                            ? (t("healthyLeaf") || "🌿 Healthy Leaf")
                            : (t("diseaseDetected") || "⚠️ Disease Detected")}
                        </Text>
                      </View>

                      {confidenceNumber > 0 && (
                        <View style={styles.confidencePill}>
                          <Text style={styles.confidencePillText}>
                            {confidenceNumber}% {t("confidenceAiEstimate") || "AI Confidence"}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                )}

                {/* Primary Diagnosis Clinic Card */}
                <View style={[styles.diagnosisCard, isHealthy && styles.diagnosisCardHealthy]}>
                  <View style={styles.diagnosisTopRow}>
                    <View style={styles.cropBadge}>
                      <Text style={styles.cropBadgeText}>🌱 {resolvedCrop}</Text>
                    </View>

                    {diseaseInfo?.verificationStatus === "verified" ? (
                      <View style={styles.verifiedChip}>
                        <Text style={styles.verifiedChipText}>🛡️ {t("verifiedDatabase") || "Verified Database"}</Text>
                      </View>
                    ) : (
                      <View style={styles.aiBadge}>
                        <Text style={styles.aiBadgeText}>🤖 {t("aiDiagnosis") || "AI Precision"}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.diseaseName}>
                    {isHealthy
                      ? (t("healthyLeaf") || "Healthy Leaf")
                      : isUncertain
                      ? (t("diagnosisResultTitle") || "Diagnosis Needs Confirmation")
                      : disease || "Diagnosis Needs Confirmation"}
                  </Text>

                  {/* Animated Confidence Score Visual Progress Meter */}
                  {confidenceNumber > 0 && (
                    <View style={styles.confidenceSection}>
                      <View style={styles.confidenceRow}>
                        <Text style={styles.confidenceLabel}>{confidenceStatusLabel}</Text>
                        <Text
                          style={[
                            styles.confidenceScore,
                            {
                              color: isHealthy
                                ? Palette.activeGreen
                                : confidenceNumber >= 75
                                ? Palette.error
                                : Palette.warning,
                            },
                          ]}
                        >
                          {confidenceNumber}%
                        </Text>
                      </View>
                      <View style={styles.meterTrack}>
                        <Animated.View
                          style={[
                            styles.meterFill,
                            {
                              width: meterWidthInterpolation,
                              backgroundColor: isHealthy
                                ? Palette.activeGreen
                                : confidenceNumber >= 75
                                ? Palette.error
                                : Palette.warning,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.confidenceDisclaimer}>
                        {t("disclaimerText") ||
                          "AI visual estimate based on leaf features. Consult your local agriculture extension for chemical sprays."}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Desktop Quick Shortcuts under left column */}
                {isWide && isIdentified && (
                  <View style={styles.leftColumnShortcuts}>
                    <TouchableOpacity
                      style={styles.secondaryPill}
                      onPress={handleToggleFavorite}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.secondaryPillText}>
                        {isSaved ? "⭐ " + (t("savedInFavorites") || "Saved in Library") : "☆ " + (t("saveToFavorites") || "Save to Library")}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryPill}
                      onPress={handleShareWhatsApp}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.secondaryPillText}>💬 WhatsApp</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.secondaryPill}
                      onPress={handleShareReport}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.secondaryPillText}>{t("shareDiagnosis") || "↗ Share"}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* RIGHT COLUMN: Treatment Protocols, Symptoms, Prevention, Causes & Actions */}
              <View style={[styles.columnRight, isWide && styles.columnRightWide]}>
                {/* HEALTHY RESULT SECTION */}
                {isHealthy && (
                  <View style={styles.healthySection}>
                    <View style={styles.healthyInfoBox}>
                      <View style={styles.healthyCheckCircle}>
                        <Text style={styles.healthyEmoji}>✅</Text>
                      </View>
                      <Text style={styles.healthyHeading}>{t("plantHealthStatus") || "Plant Health Status: Excellent"}</Text>
                      <Text style={styles.healthyBody}>
                        {message ||
                          "The leaf appears healthy based on AI visual diagnosis. No active fungal, bacterial, or pest infection was detected."}
                      </Text>
                    </View>

                    <View style={styles.advisoryBox}>
                      <View style={styles.advisoryHeaderRow}>
                        <Text style={styles.advisoryIcon}>💡</Text>
                        <Text style={styles.advisoryTitle}>{t("dailyCropCare") || "Maintenance Guidelines"}</Text>
                      </View>
                      <Text style={styles.advisoryText}>
                        • Inspect underside of lower leaves once a week for early signs of mites or mildew.{"\n"}
                        • Water at root zone in early morning to keep foliage dry.{"\n"}
                        • Maintain balanced soil nitrogen to prevent excessive soft vegetative growth.
                      </Text>
                    </View>
                  </View>
                )}

                {/* UNCERTAIN RESULT SECTION */}
                {isUncertain && (
                  <View style={styles.warningStateCard}>
                    <Text style={styles.stateEmoji}>ℹ️</Text>
                    <Text style={styles.stateTitle}>{t("diagnosisResultTitle") || "Diagnosis Needs Confirmation"}</Text>
                    <Text style={styles.stateDesc}>
                      {message ||
                        "The image features are not clear enough to make a high-certainty identification. Take a closer photo in daylight or consult your local agriculture extension."}
                    </Text>
                  </View>
                )}

                {/* IDENTIFIED DISEASE: TABS & DETAILS */}
                {!isHealthy && !isUncertain && (
                  <View>
                    {/* Database Loading State */}
                    {loadingDisease && (
                      <View style={styles.dbLoadingCard}>
                        <ActivityIndicator size="small" color={Palette.darkGreen} />
                        <Text style={styles.dbLoadingText}>
                          Connecting to CropDoc agronomy database...
                        </Text>
                      </View>
                    )}

                    {/* Overview description */}
                    {activeDescription ? (
                      <View style={styles.descCard}>
                        <View style={styles.descTitleRow}>
                          <Text style={styles.descEmoji}>📖</Text>
                          <Text style={styles.descTitle}>{t("diseaseLibrary") || "Disease Overview"}</Text>
                        </View>
                        <Text style={styles.descText}>{activeDescription}</Text>
                      </View>
                    ) : null}

                    {/* Interactive Filter Pills Bar (Spacious & Clean) */}
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.tabScrollTrack}
                    >
                      <TouchableOpacity
                        style={[styles.tabScrollBtn, activeTab === "all" && styles.tabScrollBtnActive]}
                        onPress={() => setActiveTab("all")}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.tabEmoji}>📋</Text>
                        <Text style={[styles.tabScrollText, activeTab === "all" && styles.tabScrollTextActive]}>
                          {t("tabAll") || "Full Report"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tabScrollBtn, activeTab === "treatment" && styles.tabScrollBtnActive]}
                        onPress={() => setActiveTab("treatment")}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.tabEmoji}>💊</Text>
                        <Text style={[styles.tabScrollText, activeTab === "treatment" && styles.tabScrollTextActive]}>
                          {t("tabRemedies") || "Remedies & Treatment"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tabScrollBtn, activeTab === "symptoms" && styles.tabScrollBtnActive]}
                        onPress={() => setActiveTab("symptoms")}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.tabEmoji}>🔍</Text>
                        <Text style={[styles.tabScrollText, activeTab === "symptoms" && styles.tabScrollTextActive]}>
                          {t("tabSymptoms") || "Symptoms"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tabScrollBtn, activeTab === "prevention" && styles.tabScrollBtnActive]}
                        onPress={() => setActiveTab("prevention")}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.tabEmoji}>🛡️</Text>
                        <Text style={[styles.tabScrollText, activeTab === "prevention" && styles.tabScrollTextActive]}>
                          {t("tabPrevention") || "Prevention"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.tabScrollBtn, activeTab === "causes" && styles.tabScrollBtnActive]}
                        onPress={() => setActiveTab("causes")}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.tabEmoji}>🦠</Text>
                        <Text style={[styles.tabScrollText, activeTab === "causes" && styles.tabScrollTextActive]}>
                          {t("tabCauses") || "Causes & Weather"}
                        </Text>
                      </TouchableOpacity>
                    </ScrollView>

                    {/* SECTION 1: OBSERVED SYMPTOMS (Clean, Distinct Visual Markers) */}
                    {(activeTab === "all" || activeTab === "symptoms") && (
                      <View style={styles.symptomsCardBox}>
                        <View style={styles.sectionHeaderRow}>
                          <View style={styles.symptomsIconCircle}>
                            <Text style={{ fontSize: 18 }}>🔍</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.sectionHeading}>
                              {t("symptomsObserved") || "Observed Leaf Symptoms"}
                            </Text>
                            <Text style={styles.sectionSub}>Visual diagnostic pathology detected on foliage</Text>
                          </View>
                          {activeSymptoms.length > 0 && (
                            <View style={styles.countBadge}>
                              <Text style={styles.countBadgeText}>{activeSymptoms.length} Markers</Text>
                            </View>
                          )}
                        </View>

                        {activeSymptoms.length > 0 ? (
                          activeSymptoms.map((sym, index) => (
                            <View key={index} style={styles.symptomItemCard}>
                              <View style={styles.symptomBulletCircle}>
                                <Text style={{ fontSize: 10 }}>🔸</Text>
                              </View>
                              <Text style={styles.symptomText}>{sym}</Text>
                            </View>
                          ))
                        ) : (
                          <Text style={styles.emptyTabText}>
                            Chlorosis, necrotic lesions, leaf spots, or fungal powder observed on foliage.
                          </Text>
                        )}
                      </View>
                    )}

                    {/* SECTION 2: TREATMENT & ACTIONABLE REMEDIES (High-Contrast Protocols) */}
                    {(activeTab === "all" || activeTab === "treatment") && (
                      <View style={styles.treatmentCardBox}>
                        <View style={styles.sectionHeaderRow}>
                          <View style={styles.treatmentIconCircle}>
                            <Text style={{ fontSize: 18 }}>💊</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.sectionHeading}>
                              {t("remediesTreatment") || "Treatment & Actionable Remedies"}
                            </Text>
                            <Text style={styles.sectionSub}>Scientific recovery protocol & crop management</Text>
                          </View>
                        </View>

                        {activeTreatment.length > 0 ? (
                          activeTreatment.map((item, index) => (
                            <View key={index} style={styles.stepCard}>
                              <View style={styles.stepNumBadge}>
                                <Text style={styles.stepNumText}>{index + 1}</Text>
                              </View>
                              <Text style={styles.stepText}>{item}</Text>
                            </View>
                          ))
                        ) : (
                          <Text style={styles.emptyTabText}>
                            Apply bio-fungicides or copper oxychloride if symptoms persist. Always follow manufacturer dosages.
                          </Text>
                        )}

                        {/* Safety Callout Box */}
                        <View style={styles.safetyCard}>
                          <View style={styles.safetyTitleRow}>
                            <Text style={{ fontSize: 16 }}>⚠️</Text>
                            <Text style={styles.safetyHeading}>Pesticide & Foliar Safety Rule</Text>
                          </View>
                          <Text style={styles.safetyText}>
                            Always wear gloves and mask. Spray during early morning or late evening (dusk) to prevent leaf scorching and protect beneficial pollinators like honeybees.
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* SECTION 3: PREVENTIVE MEASURES */}
                    {(activeTab === "all" || activeTab === "prevention") && (
                      <View style={styles.preventionCardBox}>
                        <View style={styles.sectionHeaderRow}>
                          <View style={styles.preventionIconCircle}>
                            <Text style={{ fontSize: 18 }}>🛡️</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.sectionHeading}>
                              {t("preventiveMeasures") || "Long-Term Prevention"}
                            </Text>
                            <Text style={styles.sectionSub}>Cultural practices to prevent reinfection</Text>
                          </View>
                        </View>

                        {activePrevention.length > 0 ? (
                          activePrevention.map((prev, index) => (
                            <View key={index} style={styles.preventionItemCard}>
                              <View style={styles.preventionBulletCircle}>
                                <Text style={{ fontSize: 11 }}>🌱</Text>
                              </View>
                              <Text style={styles.preventionText}>{prev}</Text>
                            </View>
                          ))
                        ) : (
                          <Text style={styles.emptyTabText}>
                            Rotate crops every season, prune infected plant debris, and avoid overhead sprinkler watering.
                          </Text>
                        )}
                      </View>
                    )}

                    {/* SECTION 4: CAUSES & WEATHER TRIGGERS */}
                    {(activeTab === "all" || activeTab === "causes") && (
                      <View style={styles.causesCardBox}>
                        <View style={styles.sectionHeaderRow}>
                          <View style={styles.causesIconCircle}>
                            <Text style={{ fontSize: 18 }}>🦠</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.sectionHeading}>
                              {t("causesWeather") || "Pathogens & Weather Triggers"}
                            </Text>
                            <Text style={styles.sectionSub}>Biological agents and environmental drivers</Text>
                          </View>
                        </View>

                        {activeCauses.length > 0 ? (
                          activeCauses.map((cause, index) => (
                            <View key={index} style={styles.causesItemCard}>
                              <View style={styles.causesBulletCircle}>
                                <Text style={{ fontSize: 11 }}>🔬</Text>
                              </View>
                              <Text style={styles.causesText}>{cause}</Text>
                            </View>
                          ))
                        ) : (
                          <Text style={styles.emptyTabText}>
                            Fungal or bacterial spore spread accelerated by wet conditions and crowded plant spacing.
                          </Text>
                        )}

                        {aiConditions.length > 0 && (
                          <View style={styles.weatherBox}>
                            <View style={styles.weatherTitleRow}>
                              <Text style={{ fontSize: 16 }}>🌦️</Text>
                              <Text style={styles.weatherHeading}>Favourable Weather Triggers</Text>
                            </View>
                            {aiConditions.map((cond, idx) => (
                              <View key={idx} style={styles.weatherItemRow}>
                                <Text style={styles.weatherDot}>•</Text>
                                <Text style={styles.weatherText}>{cond}</Text>
                              </View>
                            ))}
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                )}

                {/* Action Buttons Dock */}
                <View style={styles.actionDock}>
                  {/* PDF Report Button */}
                  <TouchableOpacity
                    style={styles.pdfButton}
                    onPress={handleDownloadPdf}
                    disabled={isGeneratingPdf}
                    activeOpacity={0.88}
                  >
                    {isGeneratingPdf ? (
                      <View style={styles.btnLoadingRow}>
                        <ActivityIndicator size="small" color={Palette.white} />
                        <Text style={styles.pdfButtonText}>{t("generatingPdfReport") || "Generating PDF..."}</Text>
                      </View>
                    ) : (
                      <View style={styles.btnRow}>
                        <Text style={styles.btnEmoji}>📄</Text>
                        <Text style={styles.pdfButtonText}>{t("downloadPdfReport") || "Download Agronomy PDF Report"}</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Direct WhatsApp Share Button */}
                  <TouchableOpacity
                    style={styles.whatsappButton}
                    onPress={handleShareWhatsApp}
                    activeOpacity={0.88}
                  >
                    <View style={styles.btnRow}>
                      <Text style={styles.btnEmoji}>💬</Text>
                      <Text style={styles.whatsappButtonText}>{t("shareOnWhatsapp") || "Share via WhatsApp"}</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Scan Another Leaf Button */}
                  <TouchableOpacity
                    style={styles.scanAnotherBtn}
                    onPress={() => router.push("/(tabs)/scan")}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.btnEmoji}>📷</Text>
                    <Text style={styles.scanAnotherBtnText}>{t("scanAnotherLeaf") || "Scan Another Leaf"}</Text>
                  </TouchableOpacity>

                  {/* Secondary Pill Row (Mobile) */}
                  {!isWide && (
                    <View style={styles.secondaryRow}>
                      {isIdentified && (
                        <TouchableOpacity
                          style={styles.secondaryPill}
                          onPress={handleToggleFavorite}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.secondaryPillText}>
                            {isSaved ? "⭐ " + (t("savedInFavorites") || "Saved in Library") : "☆ " + (t("saveToFavorites") || "Save to Library")}
                          </Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.secondaryPill}
                        onPress={() => router.replace("/(tabs)/home")}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.secondaryPillText}>🏠 {t("backToHomeBtn") || "Return to Dashboard"}</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Return to Dashboard for desktop/tablet */}
                  {isWide && (
                    <TouchableOpacity
                      style={styles.secondaryPillFull}
                      onPress={() => router.replace("/(tabs)/home")}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.secondaryPillText}>🏠 {t("backToHomeBtn") || "Return to Dashboard"}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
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
    backgroundColor: Palette.appBackground,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing["5xl"],
  },
  scrollContentWide: {
    paddingHorizontal: Spacing["3xl"],
    paddingVertical: Spacing["3xl"],
    alignItems: "center",
  },
  container: {
    width: "100%",
  },
  containerWide: {
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
  },

  // Responsive two-column split layout
  responsiveLayout: {
    width: "100%",
  },
  responsiveLayoutWide: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing["2xl"],
  },
  columnLeft: {
    width: "100%",
  },
  columnLeftWide: {
    flex: 5,
    maxWidth: 460,
  },
  columnRight: {
    width: "100%",
  },
  columnRightWide: {
    flex: 7,
  },
  leftColumnShortcuts: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },

  // Floating Toast Notification
  toastContainer: {
    position: "absolute",
    top: Platform.OS === "android" ? 44 : 20,
    alignSelf: "center",
    backgroundColor: Palette.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: BorderRadius.pill,
    zIndex: 9999,
    ...Shadows.elevated,
  },
  toastText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
    letterSpacing: 0.2,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.cardBackground,
    borderWidth: 1.5,
    borderColor: Palette.border,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.subtle,
  },
  backIcon: {
    fontSize: 28,
    color: Palette.darkGreen,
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
    color: Palette.darkGreen,
    letterSpacing: -0.2,
  },
  headerCropPill: {
    backgroundColor: Palette.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
    marginTop: 2,
  },
  headerCropText: {
    fontSize: 11,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  headerActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  headerIconBtn: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.cardBackground,
    borderWidth: 1.5,
    borderColor: Palette.border,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.subtle,
  },
  headerIconBtnActive: {
    backgroundColor: Palette.pastelGreen,
    borderColor: Palette.primaryGreen,
  },
  headerWhatsappBtn: {
    backgroundColor: "#E8F8EE",
    borderColor: "#4F9560",
  },
  headerBtnEmoji: {
    fontSize: 18,
  },

  // Leaf Photo Preview Card
  imageCard: {
    borderRadius: BorderRadius["2xl"],
    overflow: "hidden",
    backgroundColor: "#112018",
    marginBottom: Spacing.xl,
    position: "relative",
    borderWidth: 1.5,
    borderColor: Palette.border,
    ...Shadows.elevated,
  },
  imageCardWide: {
    marginBottom: Spacing.xl,
  },
  scannedImage: {
    width: "100%",
    height: 240,
  },
  scannedImageWide: {
    height: 320,
  },
  imageGradientOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 90,
    backgroundColor: "rgba(18, 38, 26, 0.65)",
  },
  imageOverlayRow: {
    position: "absolute",
    bottom: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  imageBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    ...Shadows.subtle,
  },
  badgeAlert: {
    backgroundColor: Palette.error,
  },
  badgeHealthy: {
    backgroundColor: Palette.activeGreen,
  },
  badgeWarning: {
    backgroundColor: Palette.warning,
  },
  badgeRejected: {
    backgroundColor: "#424242",
  },
  imageBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
    letterSpacing: 0.3,
  },
  confidencePill: {
    backgroundColor: "rgba(0,0,0,0.72)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  confidencePillText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
  },

  // Primary Diagnosis Clinic Card
  diagnosisCard: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  diagnosisCardHealthy: {
    backgroundColor: Palette.cardBackground,
    borderColor: Palette.softSage,
  },
  diagnosisTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  cropBadge: {
    backgroundColor: Palette.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
  },
  cropBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  verifiedChip: {
    backgroundColor: Palette.lightGreen,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    borderWidth: 1.5,
    borderColor: Palette.primaryGreen,
  },
  verifiedChipText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  aiBadge: {
    backgroundColor: "#F0EBF8",
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: "#D1C4E9",
  },
  aiBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: "#5E35B1",
  },
  diseaseName: {
    fontSize: Typography.sizes.xl,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: Spacing.md,
    letterSpacing: -0.3,
  },
  confidenceSection: {
    marginTop: Spacing.xs,
    backgroundColor: Palette.lightGreen,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
  },
  confidenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  confidenceLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  confidenceScore: {
    fontSize: Typography.sizes.base,
    fontWeight: "900",
  },
  meterTrack: {
    height: 10,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.pastelGreen,
    overflow: "hidden",
    marginBottom: 8,
  },
  meterFill: {
    height: "100%",
    borderRadius: BorderRadius.pill,
  },
  confidenceDisclaimer: {
    fontSize: 11,
    color: Palette.secondaryText,
    lineHeight: 16,
  },

  // Centered State Wrapper for Not a Leaf / Non-Agri
  centeredStateWrapper: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.xl,
  },
  errorStateCard: {
    width: "100%",
    maxWidth: 540,
    backgroundColor: "#FDF2F2",
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FAD1D1",
    ...Shadows.card,
  },
  warningStateCard: {
    width: "100%",
    maxWidth: 540,
    backgroundColor: "#FFFBF0",
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FCE7C5",
    ...Shadows.card,
  },
  stateIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    ...Shadows.subtle,
  },
  stateEmoji: {
    fontSize: 32,
  },
  stateTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  stateDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    textAlign: "center",
    lineHeight: 19,
    marginBottom: Spacing.xl,
    maxWidth: 360,
  },
  tryAgainBtn: {
    backgroundColor: Palette.darkGreen,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: BorderRadius.lg,
    ...Shadows.card,
  },
  tryAgainBtnText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
  },

  // Healthy section
  healthySection: {
    marginBottom: Spacing.xl,
  },
  healthyInfoBox: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    borderWidth: 1.5,
    borderColor: Palette.border,
    alignItems: "center",
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  healthyCheckCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  healthyEmoji: {
    fontSize: 32,
  },
  healthyHeading: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.darkGreen,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  healthyBody: {
    fontSize: Typography.sizes.sm,
    color: Palette.secondaryText,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 460,
  },
  advisoryBox: {
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
  },
  advisoryHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  advisoryIcon: {
    fontSize: 16,
  },
  advisoryTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  advisoryText: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 19,
  },

  // DB Loading
  dbLoadingCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  dbLoadingText: {
    fontSize: Typography.sizes.xs,
    color: Palette.darkGreen,
    fontWeight: "700",
  },

  // Description Card
  descCard: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
    marginBottom: Spacing.xl,
    ...Shadows.subtle,
  },
  descTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  descEmoji: {
    fontSize: 16,
  },
  descTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  descText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    lineHeight: 19,
  },

  // Tab Bar
  // Tab Bar (Horizontal Scroll Track)
  tabScrollTrack: {
    paddingHorizontal: 2,
    paddingVertical: 4,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  tabScrollBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.cardBackground,
    borderWidth: 1.5,
    borderColor: Palette.border,
    gap: 6,
    ...Shadows.subtle,
  },
  tabScrollBtnActive: {
    backgroundColor: Palette.darkGreen,
    borderColor: Palette.darkGreen,
    ...Shadows.card,
  },
  tabScrollText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  tabScrollTextActive: {
    color: Palette.white,
    fontWeight: "900",
  },
  tabEmoji: {
    fontSize: 14,
  },

  // Distinct Diagnostic Section Cards
  symptomsCardBox: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Palette.border,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  treatmentCardBox: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Palette.pastelGreen,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  preventionCardBox: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Palette.border,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  causesCardBox: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Palette.border,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },

  // Headers
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  symptomsIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  treatmentIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Palette.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  preventionIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: Palette.pastelGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  causesIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeading: {
    fontSize: Typography.sizes.base,
    fontWeight: "900",
    color: Palette.primaryText,
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: Palette.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: Palette.darkGreen,
  },

  // Step cards for treatment
  stepCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
  },
  stepNumBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Palette.darkGreen,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: "900",
    color: Palette.white,
  },
  stepText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 19,
    fontWeight: "600",
  },

  // Symptom Items
  symptomItemCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Palette.appBackground,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  symptomBulletCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  symptomText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 18,
    fontWeight: "600",
  },

  // Prevention Items
  preventionItemCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Palette.appBackground,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  preventionBulletCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Palette.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  preventionText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 18,
    fontWeight: "500",
  },

  // Causes Items
  causesItemCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: Palette.appBackground,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  causesBulletCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  causesText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 18,
    fontWeight: "500",
  },
  emptyTabText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  safetyCard: {
    backgroundColor: "#FFFBF0",
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginTop: Spacing.md,
    borderWidth: 1.5,
    borderColor: "#FCE7C5",
  },
  safetyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  safetyHeading: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: "#B45309",
  },
  safetyText: {
    fontSize: 11,
    color: "#78350F",
    lineHeight: 17,
  },

  // Weather Box
  weatherBox: {
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
  },
  weatherTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.sm,
  },
  weatherHeading: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
  weatherItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
    gap: 6,
  },
  weatherDot: {
    fontSize: 14,
    color: Palette.darkGreen,
    lineHeight: 16,
  },
  weatherText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 17,
  },

  // Action Buttons Dock
  actionDock: {
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  pdfButton: {
    backgroundColor: Palette.primaryGreen,
    paddingVertical: 15,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.card,
  },
  whatsappButton: {
    backgroundColor: "#2E7D32",
    paddingVertical: 14,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.subtle,
  },
  whatsappButtonText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
    letterSpacing: 0.2,
  },
  scanAnotherBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.darkGreen,
    paddingVertical: 15,
    borderRadius: BorderRadius.xl,
    gap: Spacing.xs,
    ...Shadows.elevated,
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  btnLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  btnEmoji: {
    fontSize: 18,
  },
  pdfButtonText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
    letterSpacing: 0.2,
  },
  scanAnotherBtnText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
    letterSpacing: 0.2,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  secondaryPill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.cardBackground,
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
    ...Shadows.subtle,
  },
  secondaryPillFull: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.cardBackground,
    paddingVertical: 12,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
    ...Shadows.subtle,
  },
  secondaryPillText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.darkGreen,
  },
});
