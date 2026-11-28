/**
 * CropDoc - AI Crop Leaf Scanner Screen
 * 
 * Provides real-time camera capture and gallery upload for crop disease diagnosis.
 * 
 * Workflow:
 * 1. Capture leaf photo using Expo Camera or pick from device photo library.
 * 2. Compress image using Expo ImageManipulator (JPEG 82% quality, 1200px max width).
 * 3. User selects or enters target crop type (Wheat, Rice, Cotton, Tomato, etc.).
 * 4. Image is sent via multipart/form-data to Node.js backend.
 * 5. Gemini AI classifies leaf pathology, determines disease & confidence score.
 * 6. Record is saved to local AsyncStorage + synced to MongoDB Atlas.
 * 7. User is automatically redirected to the Diagnosis Result screen.
 */

import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  Alert,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter, useLocalSearchParams } from "expo-router";

import { analyzeLeafImage } from "../../services/imageService";
import {
  saveScanRecord,
  HistoryRecord,
} from "../../services/storageService";
import { useLanguage } from "../../context/LanguageContext";
import { SUPPORTED_CROPS } from "../../constants/crops";
import { useResponsive } from "../../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../../constants/theme";

const { width } = Dimensions.get("window");

const SCAN_STEPS = [
  "Analyzing leaf texture & coloration...",
  "Identifying fungal & bacterial markers...",
  "Consulting agronomy disease library...",
  "Finalizing treatment recommendations...",
];

export default function ScanScreen() {
  const router = useRouter();
  const { initialCrop } = useLocalSearchParams<{ initialCrop?: string }>();
  const { t } = useLanguage();
  const { isDesktop, isTablet, isWide } = useResponsive();

  const cameraRef = useRef<any>(null);

  const [image, setImage] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<string>(initialCrop || "");
  const [customCrop, setCustomCrop] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Camera settings
  const [showCamera, setShowCamera] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"back" | "front">("back");
  const [cameraFlash, setCameraFlash] = useState<"off" | "on" | "auto">("off");
  const [zoom, setZoom] = useState(0);

  const [permission, requestPermission] = useCameraPermissions();

  // Set initial crop if navigated from crop explorer
  useEffect(() => {
    if (initialCrop) {
      setSelectedCrop(initialCrop);
    }
  }, [initialCrop]);

  // Loading step timer during real API call (clean, functional only)
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % SCAN_STEPS.length);
      }, 1600);
      return () => clearInterval(interval);
    } else {
      setLoadingStep(0);
    }
  }, [loading]);

  // Prepare image as compressed JPEG
  const prepareImage = async (uri: string) => {
    if (Platform.OS === "web") {
      return uri;
    }

    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        {
          compress: 0.82,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );
      return result.uri;
    } catch {
      return uri;
    }
  };

  // Open camera handler
  const openCamera = async () => {
    if (Platform.OS === "web") {
      try {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 0.85,
        });

        if (!result.canceled && result.assets[0]) {
          setImage(result.assets[0].uri);
          setAnalysisError(null);
        }
      } catch {
        chooseImage();
      }
      return;
    }

    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          t("cameraPermissionNeeded") || "Camera Permission Needed",
          t("cameraPermissionDesc") ||
            "CropDoc needs camera access so you can take clear leaf photos for disease diagnosis."
        );
        return;
      }
    }

    setShowCamera(true);
  };

  // Capture photo from CameraView with clear tactile shutter
  const capturePhoto = async () => {
    try {
      if (!cameraRef.current) return;
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
      });

      if (photo?.uri) {
        const jpegUri = await prepareImage(photo.uri);
        setImage(jpegUri);
        setShowCamera(false);
        setAnalysisError(null);
      }
    } catch (error) {
      console.error("Camera capture error:", error);
      Alert.alert("Error", "Could not capture photo. Please try again.");
    }
  };

  // Select image from gallery
  const chooseImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });

      if (!result.canceled && result.assets[0]) {
        const jpegUri = await prepareImage(result.assets[0].uri);
        setImage(jpegUri);
        setAnalysisError(null);
      }
    } catch (error) {
      console.error("Gallery picker error:", error);
      Alert.alert("Error", "Could not load selected image.");
    }
  };

  // Analyze leaf image
  const handleAnalyze = async () => {
    if (!image || loading) return;

    const crop = selectedCrop === "Other" ? customCrop.trim() : selectedCrop.trim();

    setLoading(true);
    setAnalysisError(null);

    try {
      const response = await analyzeLeafImage(image, crop);

      if (!response.success || !response.result) {
        throw new Error(response.message || "Invalid response from server.");
      }

      const diagnosis = response.result;

      if (typeof diagnosis.isPlantLeaf !== "boolean") {
        throw new Error("Invalid diagnosis response format.");
      }

      const detectedCrop = diagnosis.crop || "";
      const detectedDisease = diagnosis.disease || "";
      const confidence = Number(diagnosis.confidence) || 0;

      const symptoms = Array.isArray(diagnosis.symptoms)
        ? diagnosis.symptoms.filter((item: unknown) => typeof item === "string")
        : [];

      const possibleCauses = Array.isArray(diagnosis.possibleCauses)
        ? diagnosis.possibleCauses.filter((item: unknown) => typeof item === "string")
        : [];

      const diagnosisStatus = diagnosis.diagnosisStatus || "uncertain";

      // Save to user scan history
      if (diagnosis.isPlantLeaf && detectedCrop && detectedDisease) {
        const record: HistoryRecord = {
          id: Date.now().toString(),
          imageUri: image,
          crop: detectedCrop,
          disease: detectedDisease,
          confidence,
          date: new Date().toISOString(),
        };
        await saveScanRecord(record);
      }

      // Navigate to diagnosis results screen
      router.push({
        pathname: "/result",
        params: {
          imageUri: image,
          isPlantLeaf: String(diagnosis.isPlantLeaf),
          crop: detectedCrop,
          disease: detectedDisease,
          confidence: String(confidence),
          selectedCrop: crop,
          description: diagnosis.description || "",
          symptoms: JSON.stringify(symptoms),
          possibleCauses: JSON.stringify(possibleCauses),
          conditions: JSON.stringify(
            Array.isArray(diagnosis.conditions) ? diagnosis.conditions : []
          ),
          prevention: JSON.stringify(
            Array.isArray(diagnosis.prevention) ? diagnosis.prevention : []
          ),
          treatment: JSON.stringify(
            Array.isArray(diagnosis.treatment) ? diagnosis.treatment : []
          ),
          diagnosisStatus,
          message: diagnosis.message || "",
        },
      });
    } catch (error: any) {
      console.error("Analysis error:", error);
      setAnalysisError(
        error.message ||
          "Unable to complete diagnosis. Please ensure leaf is clear and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Full Screen Native Camera View - Clean, NO decorative animations
  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.cameraView}
          facing={cameraFacing}
          flash={cameraFlash}
          zoom={zoom}
        >
          {/* Top Controls Overlay */}
          <SafeAreaView style={styles.cameraTopBar}>
            <TouchableOpacity
              style={styles.cameraTopBtn}
              onPress={() => setShowCamera(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.cameraTopBtnText}>✕ Close</Text>
            </TouchableOpacity>

            <View style={styles.cameraTopRightGroup}>
              {/* Flash Toggle */}
              <TouchableOpacity
                style={styles.cameraTopBtn}
                onPress={() =>
                  setCameraFlash((prev) =>
                    prev === "off" ? "on" : prev === "on" ? "auto" : "off"
                  )
                }
                activeOpacity={0.7}
              >
                <Text style={styles.cameraTopBtnText}>
                  {cameraFlash === "on" ? "⚡ On" : cameraFlash === "auto" ? "⚡ Auto" : "⚡ Off"}
                </Text>
              </TouchableOpacity>

              {/* Flip Camera */}
              <TouchableOpacity
                style={styles.cameraTopBtn}
                onPress={() =>
                  setCameraFacing((prev) => (prev === "back" ? "front" : "back"))
                }
                activeOpacity={0.7}
              >
                <Text style={styles.cameraTopBtnText}>🔄 Flip</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          {/* Simple Static Framing Guide - No animations */}
          <View style={styles.reticleContainer}>
            <View style={styles.reticleFrame}>
              <View style={[styles.reticleCorner, styles.cornerTL]} />
              <View style={[styles.reticleCorner, styles.cornerTR]} />
              <View style={[styles.reticleCorner, styles.cornerBL]} />
              <View style={[styles.reticleCorner, styles.cornerBR]} />
            </View>
            <View style={styles.guideBadge}>
              <Text style={styles.guideBadgeText}>
                {t("positionLeafGuide") || "Position the affected leaf clearly inside the frame."}
              </Text>
            </View>
          </View>

          {/* Clear Zoom Controls */}
          <View style={styles.zoomBar}>
            {[
              { label: "1x", val: 0 },
              { label: "2x", val: 0.33 },
              { label: "3x", val: 0.66 },
              { label: "4x", val: 1.0 },
            ].map((item) => {
              const isSelected = Math.abs(zoom - item.val) < 0.15;
              return (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.zoomPill, isSelected && styles.zoomPillActive]}
                  onPress={() => setZoom(item.val)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.zoomPillText,
                      isSelected && styles.zoomPillTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bottom Controls with Prominent Shutter Button */}
          <SafeAreaView style={styles.cameraBottomBar}>
            <TouchableOpacity
              style={styles.galleryShortcutBtn}
              onPress={() => {
                setShowCamera(false);
                chooseImage();
              }}
              activeOpacity={0.75}
            >
              <Text style={styles.galleryShortcutEmoji}>🖼️</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shutterRing}
              onPress={capturePhoto}
              activeOpacity={0.65}
            >
              <View style={styles.shutterCore} />
            </TouchableOpacity>

            <View style={{ width: 50 }} />
          </SafeAreaView>
        </CameraView>
      </View>
    );
  }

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
              onPress={() => router.push("/(tabs)/home")}
              activeOpacity={0.7}
            >
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>
            <View style={styles.headerTextWrap}>
              <Text style={styles.screenTitle}>{t("scanTitle") || "Crop Scanner"}</Text>
              <Text style={styles.screenSubtitle}>
                {t("aiDiagnosis") || "AI Precision Disease Detection"}
              </Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Clean Guidance Card */}
          <View style={styles.guideBanner}>
            <View style={styles.guideBadgeIcon}>
              <Text style={styles.guideEmoji}>🌿</Text>
            </View>
            <View style={styles.guideTextWrap}>
              <Text style={styles.guideHeading}>
                {t("positionLeafGuide") || "Position the affected leaf clearly"}
              </Text>
              <Text style={styles.guideSub}>
                {t("scanDescription") ||
                  "Capture or select a crop leaf photo to identify crop and diseases using AI."}
              </Text>
            </View>
          </View>

          {/* Image Capture / Preview Area */}
          <View style={styles.dropzoneCard}>
            {image ? (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: image }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />

                {/* Photo Action Floating Controls */}
                {!loading && (
                  <View style={styles.previewControls}>
                    <TouchableOpacity
                      style={styles.retakeBtn}
                      onPress={openCamera}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.retakeBtnText}>📷 {t("retake") || "Retake"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.clearBtn}
                      onPress={() => setImage(null)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.clearBtnText}>✕ {t("remove") || "Remove"}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.emptyDropzone}>
                <View style={styles.emptyDropzoneCircle}>
                  <Text style={styles.emptyDropzoneEmoji}>📸</Text>
                </View>
                <Text style={styles.emptyDropzoneTitle}>
                  {t("scanLeafNow") || "Upload a Crop Leaf Photo"}
                </Text>
                <Text style={styles.emptyDropzoneDesc}>
                  {t("takePhotoGallery") ||
                    "Take a new photo with camera or select an existing photo from gallery."}
                </Text>

                <View style={styles.dropzoneActions}>
                  <TouchableOpacity
                    style={styles.dropzoneCameraBtn}
                    onPress={openCamera}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.dropzoneCameraEmoji}>📷</Text>
                    <Text style={styles.dropzoneCameraText}>{t("takePhoto") || "Take Photo"}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.dropzoneGalleryBtn}
                    onPress={chooseImage}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.dropzoneGalleryEmoji}>🖼️</Text>
                    <Text style={styles.dropzoneGalleryText}>{t("fromGallery") || "From Gallery"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Crop Selection Section */}
          <View style={styles.cropSection}>
            <View style={styles.cropSectionHeader}>
              <Text style={styles.cropSectionTitle}>
                {t("selectCropOptional") || "Select Crop (Optional)"}
              </Text>
              <Text style={styles.cropSectionSub}>
                {t("selectCropHint") || "Helps AI narrow down species-specific pathogens"}
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cropChipScroll}
            >
              <TouchableOpacity
                style={[
                  styles.cropChip,
                  !selectedCrop && styles.cropChipActive,
                ]}
                onPress={() => setSelectedCrop("")}
                activeOpacity={0.8}
              >
                <Text style={styles.cropChipEmoji}>✨</Text>
                <Text
                  style={[
                    styles.cropChipText,
                    !selectedCrop && styles.cropChipTextActive,
                  ]}
                >
                  {t("autoDetectCrop") || "Auto-Detect"}
                </Text>
              </TouchableOpacity>

              {SUPPORTED_CROPS.map((crop) => {
                const isSelected = selectedCrop === crop.name;
                return (
                  <TouchableOpacity
                    key={crop.name}
                    style={[
                      styles.cropChip,
                      isSelected && styles.cropChipActive,
                    ]}
                    onPress={() => setSelectedCrop(crop.name)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.cropChipEmoji}>{crop.emoji}</Text>
                    <Text
                      style={[
                        styles.cropChipText,
                        isSelected && styles.cropChipTextActive,
                      ]}
                    >
                      {crop.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                style={[
                  styles.cropChip,
                  selectedCrop === "Other" && styles.cropChipActive,
                ]}
                onPress={() => setSelectedCrop("Other")}
                activeOpacity={0.8}
              >
                <Text style={styles.cropChipEmoji}>🌿</Text>
                <Text
                  style={[
                    styles.cropChipText,
                    selectedCrop === "Other" && styles.cropChipTextActive,
                  ]}
                >
                  {t("otherCrop") || "Other Crop"}
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {selectedCrop === "Other" && (
              <TextInput
                style={styles.customCropInput}
                placeholder={t("enterCropName") || "Enter crop name (e.g. Mustard, Chickpea)..."}
                placeholderTextColor={Palette.secondaryText}
                value={customCrop}
                onChangeText={setCustomCrop}
              />
            )}
          </View>

          {/* Analysis Error Alert */}
          {analysisError && (
            <View style={styles.errorCard}>
              <Text style={styles.errorEmoji}>⚠️</Text>
              <View style={styles.errorTextWrap}>
                <Text style={styles.errorTitle}>{t("unableToAnalyze") || "Analysis Notice"}</Text>
                <Text style={styles.errorBody}>{analysisError}</Text>
              </View>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={handleAnalyze}
                activeOpacity={0.8}
              >
                <Text style={styles.retryBtnText}>{t("tryAgainBtn") || "Retry"}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Progress / Loading State (Clean Standard Indicator) */}
          {loading && (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="small" color={Palette.darkGreen} />
              <View style={styles.loadingTextWrap}>
                <Text style={styles.loadingTitle}>{t("analyzingLeaf") || "Analyzing Crop Leaf"}</Text>
                <Text style={styles.loadingStepText}>
                  {SCAN_STEPS[loadingStep]}
                </Text>
              </View>
            </View>
          )}

          {/* Analyze Action Button */}
          <TouchableOpacity
            style={[
              styles.analyzeBtn,
              (!image || loading) && styles.analyzeBtnDisabled,
            ]}
            onPress={handleAnalyze}
            disabled={!image || loading}
            activeOpacity={0.88}
          >
            {loading ? (
              <ActivityIndicator size="small" color={Palette.white} />
            ) : (
              <View style={styles.analyzeBtnRow}>
                <Text style={styles.analyzeBtnEmoji}>🔬</Text>
                <Text style={styles.analyzeBtnText}>
                  {image ? (t("analyzeLeafBtn") || "Analyze Crop Leaf") : (t("takePhotoBtn") || "Select Leaf to Analyze")}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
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
    maxWidth: 720,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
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
    alignItems: "center",
  },
  screenTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.darkGreen,
  },
  screenSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },

  // Visual Guide
  guideBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.pastelGreen,
    gap: Spacing.md,
  },
  guideBadgeIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.white,
    alignItems: "center",
    justifyContent: "center",
  },
  guideEmoji: {
    fontSize: 22,
  },
  guideTextWrap: {
    flex: 1,
  },
  guideHeading: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.darkGreen,
    marginBottom: 2,
  },
  guideSub: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    lineHeight: 17,
  },

  // Dropzone
  dropzoneCard: {
    backgroundColor: Palette.cardBackground,
    borderRadius: BorderRadius["2xl"],
    borderWidth: 1.5,
    borderColor: Palette.border,
    overflow: "hidden",
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  emptyDropzone: {
    padding: Spacing["2xl"],
    alignItems: "center",
  },
  emptyDropzoneCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  emptyDropzoneEmoji: {
    fontSize: 32,
  },
  emptyDropzoneTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: Spacing.xs,
  },
  emptyDropzoneDesc: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: Spacing.xl,
    maxWidth: 320,
  },
  dropzoneActions: {
    flexDirection: "row",
    gap: Spacing.md,
    width: "100%",
    maxWidth: 380,
  },
  dropzoneCameraBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.primaryGreen,
    paddingVertical: 13,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
    ...Shadows.card,
  },
  dropzoneCameraEmoji: {
    fontSize: 16,
  },
  dropzoneCameraText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.white,
  },
  dropzoneGalleryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.lightGreen,
    paddingVertical: 13,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Palette.border,
    gap: Spacing.xs,
  },
  dropzoneGalleryEmoji: {
    fontSize: 16,
  },
  dropzoneGalleryText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "700",
    color: Palette.darkGreen,
  },

  // Preview
  previewContainer: {
    height: 300,
    width: "100%",
    position: "relative",
    backgroundColor: "#112018",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  previewControls: {
    position: "absolute",
    bottom: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  retakeBtn: {
    backgroundColor: "rgba(50, 107, 66, 0.92)",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: BorderRadius.pill,
  },
  retakeBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
  },
  clearBtn: {
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: BorderRadius.pill,
  },
  clearBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.white,
  },

  // Crop selection
  cropSection: {
    marginBottom: Spacing.xl,
  },
  cropSectionHeader: {
    marginBottom: Spacing.md,
  },
  cropSectionTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  cropSectionSub: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },
  cropChipScroll: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  cropChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.cardBackground,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    gap: 6,
    ...Shadows.subtle,
  },
  cropChipActive: {
    backgroundColor: Palette.lightGreen,
    borderColor: Palette.primaryGreen,
  },
  cropChipEmoji: {
    fontSize: 16,
  },
  cropChipText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.secondaryText,
  },
  cropChipTextActive: {
    color: Palette.darkGreen,
    fontWeight: "800",
  },
  customCropInput: {
    backgroundColor: Palette.cardBackground,
    borderWidth: 1.5,
    borderColor: Palette.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.sizes.sm,
    color: Palette.primaryText,
    marginTop: Spacing.md,
  },

  // Error Card
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FDF2F2",
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: "#FAD7D7",
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  errorEmoji: {
    fontSize: 22,
  },
  errorTextWrap: {
    flex: 1,
  },
  errorTitle: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.error,
    marginBottom: 2,
  },
  errorBody: {
    fontSize: Typography.sizes.xs,
    color: "#7D2222",
    lineHeight: 16,
  },
  retryBtn: {
    backgroundColor: Palette.error,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
  },
  retryBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.white,
  },

  // Loading State
  loadingCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.lightGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.softSage,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  loadingTextWrap: {
    flex: 1,
  },
  loadingTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.darkGreen,
    marginBottom: 2,
  },
  loadingStepText: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
  },

  // CTA
  analyzeBtn: {
    backgroundColor: Palette.darkGreen,
    paddingVertical: 16,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.elevated,
  },
  analyzeBtnDisabled: {
    backgroundColor: Palette.softSage,
    opacity: 0.7,
  },
  analyzeBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  analyzeBtnEmoji: {
    fontSize: 20,
  },
  analyzeBtnText: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.white,
  },

  // Full Screen Camera View styles
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  cameraView: {
    flex: 1,
    justifyContent: "space-between",
  },
  cameraTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === "android" ? 40 : 10,
  },
  cameraTopBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  cameraTopBtnText: {
    fontSize: Typography.sizes.xs,
    color: Palette.white,
    fontWeight: "800",
  },
  cameraTopRightGroup: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  reticleContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  reticleFrame: {
    width: 270,
    height: 270,
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderRadius: 24,
  },
  reticleCorner: {
    position: "absolute",
    width: 34,
    height: 34,
    borderColor: Palette.primaryGreen,
  },
  cornerTL: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 16,
  },
  cornerTR: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 16,
  },
  cornerBL: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 16,
  },
  cornerBR: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 16,
  },
  guideBadge: {
    backgroundColor: "rgba(38, 61, 44, 0.9)",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: BorderRadius.pill,
    marginTop: 20,
    borderWidth: 1,
    borderColor: Palette.primaryGreen,
  },
  guideBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.white,
  },
  zoomBar: {
    flexDirection: "row",
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.65)",
    borderRadius: BorderRadius.pill,
    padding: 4,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  zoomPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
  },
  zoomPillActive: {
    backgroundColor: Palette.primaryGreen,
  },
  zoomPillText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: "rgba(255,255,255,0.8)",
  },
  zoomPillTextActive: {
    color: Palette.white,
    fontWeight: "900",
  },
  cameraBottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingBottom: Platform.OS === "ios" ? 34 : 24,
    paddingHorizontal: 20,
  },
  galleryShortcutBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  galleryShortcutEmoji: {
    fontSize: 24,
  },
  shutterRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: Palette.white,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  shutterCore: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.white,
  },
});
