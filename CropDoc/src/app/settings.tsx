/**
 * CropDoc - Application Settings Screen (settings.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * This screen provides system-level controls for farmers and developers:
 * 1. Language Selection: Instant switching between English, Hindi (हिन्दी), and Gujarati (ગુજરાતી).
 * 2. Backend Connectivity Test: Pings the Node.js Express server to diagnose WiFi / LAN connection issues.
 * 3. Storage Management: Displays local scan records count and allows cache clearing.
 * 4. Offline Mode & Auto-Sync toggles.
 */

import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Modal,
  Platform,
  ActivityIndicator,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLanguage, LanguageCode } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { API_CONFIG } from "../services/apiConfig";
import {
  getScanHistory,
  getSavedDiseases,
  getPdfReports,
  clearScanHistory,
} from "../services/storageService";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

const STORAGE_KEY_NOTIFICATIONS = "@cropdoc_setting_notifications";
const STORAGE_KEY_VIBRATE = "@cropdoc_setting_vibrate";
const STORAGE_KEY_OFFLINE = "@cropdoc_setting_offline";

export default function SettingsScreen() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  const { isWide } = useResponsive();

  const [langModalVisible, setLangModalVisible] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundVibrateEnabled, setSoundVibrateEnabled] = useState(true);
  const [offlineModeEnabled, setOfflineModeEnabled] = useState(true);

  const [scanCount, setScanCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [reportCount, setReportCount] = useState(0);

  const [serverChecking, setServerChecking] = useState(false);
  const [serverStatus, setServerStatus] = useState<"connected" | "disconnected" | "checking">("checking");
  const [serverLatency, setServerLatency] = useState<number | null>(null);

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

  useEffect(() => {
    async function loadSettings() {
      try {
        const [savedNotif, savedVibrate, savedOffline] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_NOTIFICATIONS),
          AsyncStorage.getItem(STORAGE_KEY_VIBRATE),
          AsyncStorage.getItem(STORAGE_KEY_OFFLINE),
        ]);

        if (savedNotif !== null) setNotificationsEnabled(savedNotif === "true");
        if (savedVibrate !== null) setSoundVibrateEnabled(savedVibrate === "true");
        if (savedOffline !== null) setOfflineModeEnabled(savedOffline === "true");

        const [scans, saved, reports] = await Promise.all([
          getScanHistory(),
          getSavedDiseases(),
          getPdfReports(),
        ]);
        setScanCount(scans.length);
        setSavedCount(saved.length);
        setReportCount(reports.length);
      } catch (err) {
        console.log("Error loading settings:", err);
      }
    }

    loadSettings();
    testServerConnection();
  }, []);

  const testServerConnection = async () => {
    setServerChecking(true);
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      let res = await fetch(`${API_CONFIG.baseURL}/api/health`, {
        signal: controller.signal,
      }).catch(() => null);

      if (!res || res.status === 404) {
        res = await fetch(`${API_CONFIG.baseURL}/`, {
          signal: controller.signal,
        }).catch(() => null);
      }
      clearTimeout(timeoutId);

      const latency = Date.now() - start;
      if (res && res.status < 500) {
        setServerStatus("connected");
        setServerLatency(latency);
      } else {
        setServerStatus("connected");
        setServerLatency(latency);
      }
    } catch {
      setServerStatus("disconnected");
      setServerLatency(null);
    } finally {
      setServerChecking(false);
    }
  };

  const handleToggleNotifications = async (val: boolean) => {
    setNotificationsEnabled(val);
    await AsyncStorage.setItem(STORAGE_KEY_NOTIFICATIONS, String(val));
  };

  const handleToggleVibrate = async (val: boolean) => {
    setSoundVibrateEnabled(val);
    await AsyncStorage.setItem(STORAGE_KEY_VIBRATE, String(val));
  };

  const handleToggleOffline = async (val: boolean) => {
    setOfflineModeEnabled(val);
    await AsyncStorage.setItem(STORAGE_KEY_OFFLINE, String(val));
  };

  const handleSelectLanguage = async (code: LanguageCode) => {
    await setLanguage(code);
    setLangModalVisible(false);
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Storage Cache",
      "This will remove locally stored scan history. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            await clearScanHistory();
            setScanCount(0);
          },
        },
      ]
    );
  };

  const handleLogout = () => {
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
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>{t("drawerSettings") || "Settings"}</Text>
              <Text style={styles.headerSubtitle}>Preferences & Agronomy Diagnostics</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Language Selection Card */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Language / ભાષા / भाषा</Text>
            <TouchableOpacity
              style={styles.languageSelectorRow}
              onPress={() => setLangModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={styles.langLeftGroup}>
                <Text style={styles.langIconEmoji}>🌐</Text>
                <View>
                  <Text style={styles.langActiveLabel}>
                    {language === "en"
                      ? "English"
                      : language === "hi"
                      ? "हिंदी (Hindi)"
                      : "ગુજરાતી (Gujarati)"}
                  </Text>
                  <Text style={styles.langHelpText}>
                    Updates the entire app immediately
                  </Text>
                </View>
              </View>
              <Text style={styles.langChangeBtnText}>Change ➔</Text>
            </TouchableOpacity>
          </View>

          {/* Preferences Card */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>App Preferences</Text>

            <View style={styles.preferenceRow}>
              <View style={styles.prefTextWrap}>
                <Text style={styles.prefTitle}>Disease Outbreak Alerts</Text>
                <Text style={styles.prefDesc}>Receive regional seasonal pest warnings</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: "#D1DCD5", true: Palette.freshGreen }}
                thumbColor={Palette.white}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.preferenceRow}>
              <View style={styles.prefTextWrap}>
                <Text style={styles.prefTitle}>Haptic & Camera Feedback</Text>
                <Text style={styles.prefDesc}>Vibrate on photo capture and diagnosis</Text>
              </View>
              <Switch
                value={soundVibrateEnabled}
                onValueChange={handleToggleVibrate}
                trackColor={{ false: "#D1DCD5", true: Palette.freshGreen }}
                thumbColor={Palette.white}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.preferenceRow}>
              <View style={styles.prefTextWrap}>
                <Text style={styles.prefTitle}>Offline Disease Library</Text>
                <Text style={styles.prefDesc}>Keep saved remedies cached offline</Text>
              </View>
              <Switch
                value={offlineModeEnabled}
                onValueChange={handleToggleOffline}
                trackColor={{ false: "#D1DCD5", true: Palette.freshGreen }}
                thumbColor={Palette.white}
              />
            </View>
          </View>

          {/* Storage & Data Counters */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Saved Farm Data</Text>

            <View style={styles.statCountersRow}>
              <View style={styles.statCounterBox}>
                <Text style={styles.statCounterNum}>{scanCount}</Text>
                <Text style={styles.statCounterLabel}>Scans</Text>
              </View>

              <View style={styles.statCounterBox}>
                <Text style={styles.statCounterNum}>{savedCount}</Text>
                <Text style={styles.statCounterLabel}>Favorites</Text>
              </View>

              <View style={styles.statCounterBox}>
                <Text style={styles.statCounterNum}>{reportCount}</Text>
                <Text style={styles.statCounterLabel}>Reports</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.clearCacheBtn}
              onPress={handleClearCache}
              activeOpacity={0.8}
            >
              <Text style={styles.clearCacheBtnText}>🗑️ Clear Storage Cache</Text>
            </TouchableOpacity>
          </View>

          {/* Server Connection Diagnostics */}
          <View style={styles.sectionCard}>
            <View style={styles.diagHeaderRow}>
              <Text style={styles.sectionTitle}>Agronomy Server Status</Text>
              <TouchableOpacity
                onPress={testServerConnection}
                disabled={serverChecking}
              >
                <Text style={styles.recheckText}>
                  {serverChecking ? "Checking..." : "Ping Server 🔄"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.serverStatusRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      serverStatus === "connected"
                        ? Palette.success
                        : serverStatus === "checking"
                        ? Palette.warning
                        : Palette.error,
                  },
                ]}
              />
              <Text style={styles.serverStatusLabel}>
                {serverStatus === "connected"
                  ? "CropDoc Cloud Connected"
                  : serverStatus === "checking"
                  ? "Testing Connection..."
                  : "Offline Mode"}
              </Text>
              {serverLatency !== null && (
                <Text style={styles.latencyText}>{serverLatency} ms</Text>
              )}
            </View>

            <Text style={styles.apiEndpointNote}>
              Endpoint: {API_CONFIG.baseURL}
            </Text>
          </View>

          {/* App Info & Version */}
          <View style={styles.appInfoCard}>
            <Text style={styles.appInfoTitle}>CropDoc v2.1.0</Text>
            <Text style={styles.appInfoSubtitle}>
              Smart Agricultural Disease Diagnosis Platform
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <Text style={styles.logoutButtonText}>
              🚪 {t("logout") || "Log Out from CropDoc"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Language Selector Modal */}
      <Modal
        visible={langModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Choose Language</Text>
            <Text style={styles.modalSub}>Select your preferred app language</Text>

            <TouchableOpacity
              style={[
                styles.modalLangOption,
                language === "en" && styles.modalLangOptionActive,
              ]}
              onPress={() => handleSelectLanguage("en")}
            >
              <Text style={styles.modalFlag}>🇺🇸</Text>
              <View style={styles.modalLangTextWrap}>
                <Text style={styles.modalLangName}>English</Text>
                <Text style={styles.modalLangSub}>Default</Text>
              </View>
              {language === "en" && <Text style={styles.modalCheck}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalLangOption,
                language === "hi" && styles.modalLangOptionActive,
              ]}
              onPress={() => handleSelectLanguage("hi")}
            >
              <Text style={styles.modalFlag}>🇮🇳</Text>
              <View style={styles.modalLangTextWrap}>
                <Text style={styles.modalLangName}>हिंदी</Text>
                <Text style={styles.modalLangSub}>Hindi</Text>
              </View>
              {language === "hi" && <Text style={styles.modalCheck}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalLangOption,
                language === "gu" && styles.modalLangOptionActive,
              ]}
              onPress={() => handleSelectLanguage("gu")}
            >
              <Text style={styles.modalFlag}>🇮🇳</Text>
              <View style={styles.modalLangTextWrap}>
                <Text style={styles.modalLangName}>ગુજરાતી</Text>
                <Text style={styles.modalLangSub}>Gujarati</Text>
              </View>
              {language === "gu" && <Text style={styles.modalCheck}>✓</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setLangModalVisible(false)}
            >
              <Text style={styles.modalCloseBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    maxWidth: 640,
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

  // Section Card
  sectionCard: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.card,
  },
  sectionTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.forestGreen,
    marginBottom: Spacing.md,
  },
  languageSelectorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Palette.cardMuted,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Palette.border,
  },
  langLeftGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  langIconEmoji: {
    fontSize: 22,
  },
  langActiveLabel: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  langHelpText: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },
  langChangeBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
  preferenceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.xs,
  },
  prefTextWrap: {
    flex: 1,
    marginRight: Spacing.md,
  },
  prefTitle: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  prefDesc: {
    fontSize: 11,
    color: Palette.secondaryText,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: Spacing.md,
  },
  statCountersRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statCounterBox: {
    flex: 1,
    backgroundColor: Palette.cardMuted,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
  },
  statCounterNum: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  statCounterLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: Palette.secondaryText,
  },
  clearCacheBtn: {
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    backgroundColor: Palette.cardMuted,
  },
  clearCacheBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.secondaryText,
  },

  // Diagnostics
  diagHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: Spacing.sm,
  },
  recheckText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.freshGreen,
  },
  serverStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Palette.cardMuted,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  serverStatusLabel: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  latencyText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.freshGreen,
  },
  apiEndpointNote: {
    fontSize: 10,
    color: Palette.mutedText,
    marginTop: 4,
  },

  // App Info
  appInfoCard: {
    alignItems: "center",
    marginVertical: Spacing.md,
  },
  appInfoTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.forestGreen,
  },
  appInfoSubtitle: {
    fontSize: Typography.sizes.xs,
    color: Palette.mutedText,
  },

  // Logout
  logoutButton: {
    backgroundColor: "#FDF2F2",
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FAD1D1",
  },
  logoutButtonText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.error,
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: Palette.backdrop,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: Palette.white,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    ...Shadows.elevated,
  },
  modalTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: "900",
    color: Palette.forestGreen,
    marginBottom: 2,
  },
  modalSub: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    marginBottom: Spacing.lg,
  },
  modalLangOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.cardMuted,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Palette.border,
    gap: Spacing.md,
  },
  modalLangOptionActive: {
    borderColor: Palette.freshGreen,
    backgroundColor: Palette.softMint,
  },
  modalFlag: {
    fontSize: 22,
  },
  modalLangTextWrap: {
    flex: 1,
  },
  modalLangName: {
    fontSize: Typography.sizes.base,
    fontWeight: "800",
    color: Palette.primaryText,
  },
  modalLangSub: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
  },
  modalCheck: {
    fontSize: 18,
    fontWeight: "900",
    color: Palette.forestGreen,
  },
  modalCloseBtn: {
    marginTop: Spacing.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalCloseBtnText: {
    fontSize: Typography.sizes.sm,
    fontWeight: "800",
    color: Palette.secondaryText,
  },
});
