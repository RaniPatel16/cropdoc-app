/**
 * CropDoc - Farmer Profile Screen (profile.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * Displays authenticated user account details (Full Name, Email, Mobile number),
 * provides an in-place profile editor, and allows safe logout from CropDoc.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Profile Editing: Calls `updateProfile()` in `AuthContext` to update user details in MongoDB Atlas
 *    and refresh cached profile info in `AsyncStorage`.
 * 2. Secure Logout Flow: Clears JWT authentication tokens and resets user-scoped storage so that
 *    another user can safely log into the application on the same device.
 */

import React, { useState, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useResponsive } from "../hooks/useResponsive";
import {
  Palette,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from "../constants/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateProfile } = useAuth();
  const { t } = useLanguage();
  const { isWide } = useResponsive();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [mobile, setMobile] = useState(user?.mobile || "");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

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

  const handleOpenEdit = () => {
    setName(user?.name || "");
    setMobile(user?.mobile || "");
    setEditError(null);
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      setEditError("Full name is required.");
      return;
    }

    setSaving(true);
    setEditError(null);

    try {
      const res = await updateProfile(name.trim(), mobile.trim());
      if (res.success) {
        setEditModalVisible(false);
      } else {
        setEditError(res.message || "Failed to update profile.");
      }
    } catch (err: any) {
      setEditError(err.message || "An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const performLogout = async () => {
    await logout();
    router.replace("/welcome");
  };

  const handleLogoutPress = () => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        t("logoutConfirm") || "Are you sure you want to log out from CropDoc?"
      );
      if (confirmed) {
        performLogout();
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
            onPress: performLogout,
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
              <Text style={styles.headerTitle}>{t("profile") || "My Profile"}</Text>
              <Text style={styles.headerSubtitle}>Account & Farmer Details</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Profile Hero Card */}
          <View style={styles.profileHeroCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.charAt(0).toUpperCase() : "🌾"}
              </Text>
            </View>

            <Text style={styles.userName}>{user?.name || "Farmer User"}</Text>
            <Text style={styles.userEmail}>{user?.email || "No email"}</Text>

            {user?.mobile ? (
              <View style={styles.mobileBadge}>
                <Text style={styles.mobileBadgeText}>📱 {user.mobile}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={handleOpenEdit}
              activeOpacity={0.85}
            >
              <Text style={styles.editProfileBtnText}>
                ✏️ {t("editProfile") || "Edit Profile"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Account Details Box */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Farmer Details</Text>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Full Name</Text>
              <Text style={styles.detailValue}>{user?.name || "Not set"}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Email Address</Text>
              <Text style={styles.detailValue}>{user?.email || "Not set"}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Mobile Number</Text>
              <Text style={styles.detailValue}>{user?.mobile || "Not specified"}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Role</Text>
              <Text style={styles.roleBadge}>🌱 Verified Farmer</Text>
            </View>
          </View>

          {/* Quick Shortcuts */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Farm Records</Text>

            <TouchableOpacity
              style={styles.shortcutRow}
              onPress={() => router.push("/(tabs)/history")}
              activeOpacity={0.7}
            >
              <Text style={styles.shortcutEmoji}>📋</Text>
              <Text style={styles.shortcutText}>Scan History</Text>
              <Text style={styles.shortcutArrow}>➔</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.shortcutRow}
              onPress={() => router.push("/saved-diseases")}
              activeOpacity={0.7}
            >
              <Text style={styles.shortcutEmoji}>⭐</Text>
              <Text style={styles.shortcutText}>Disease Library</Text>
              <Text style={styles.shortcutArrow}>➔</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.shortcutRow}
              onPress={() => router.push("/reports")}
              activeOpacity={0.7}
            >
              <Text style={styles.shortcutEmoji}>📄</Text>
              <Text style={styles.shortcutText}>PDF Agronomy Reports</Text>
              <Text style={styles.shortcutArrow}>➔</Text>
            </TouchableOpacity>
          </View>

          {/* Logout Action */}
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogoutPress}
            activeOpacity={0.85}
          >
            <Text style={styles.logoutBtnText}>
              🚪 {t("logout") || "Log Out from CropDoc"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {t("editProfile") || "Edit Profile"}
            </Text>
            <Text style={styles.modalSub}>Update your personal farmer information</Text>

            {editError && (
              <View style={styles.modalError}>
                <Text style={styles.modalErrorText}>{editError}</Text>
              </View>
            )}

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Full Name *</Text>
              <TextInput
                style={styles.modalInput}
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
                placeholderTextColor={Palette.mutedText}
              />
            </View>

            <View style={styles.modalInputGroup}>
              <Text style={styles.modalInputLabel}>Mobile Number</Text>
              <TextInput
                style={styles.modalInput}
                value={mobile}
                onChangeText={setMobile}
                placeholder="+91 98765 43210"
                placeholderTextColor={Palette.mutedText}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>{t("cancelBtn") || "Cancel"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfile}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={Palette.white} />
                ) : (
                  <Text style={styles.modalSaveBtnText}>{t("saveChanges") || "Save"}</Text>
                )}
              </TouchableOpacity>
            </View>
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

  // Hero Card
  profileHeroCard: {
    backgroundColor: Palette.white,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["2xl"],
    alignItems: "center",
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Palette.border,
    ...Shadows.elevated,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.forestGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "900",
    color: Palette.white,
  },
  userName: {
    fontSize: Typography.sizes.xl,
    fontWeight: "900",
    color: Palette.primaryText,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: Typography.sizes.sm,
    color: Palette.secondaryText,
    marginBottom: Spacing.sm,
  },
  mobileBadge: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    marginBottom: Spacing.md,
  },
  mobileBadgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.forestGreen,
  },
  editProfileBtn: {
    backgroundColor: Palette.softMint,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Palette.freshGreen,
  },
  editProfileBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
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
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: Typography.sizes.xs,
    color: Palette.secondaryText,
    fontWeight: "600",
  },
  detailValue: {
    fontSize: Typography.sizes.xs,
    color: Palette.primaryText,
    fontWeight: "700",
  },
  roleBadge: {
    fontSize: Typography.sizes.xs,
    color: Palette.success,
    fontWeight: "800",
  },
  divider: {
    height: 1,
    backgroundColor: Palette.border,
    marginVertical: Spacing.sm,
  },
  shortcutRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    gap: Spacing.sm,
  },
  shortcutEmoji: {
    fontSize: 16,
  },
  shortcutText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
  },
  shortcutArrow: {
    fontSize: 14,
    color: Palette.mutedText,
  },

  // Logout
  logoutBtn: {
    backgroundColor: "#FDF2F2",
    borderRadius: BorderRadius.lg,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FAD1D1",
    marginTop: Spacing.sm,
  },
  logoutBtnText: {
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
    maxWidth: 420,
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
  modalError: {
    backgroundColor: "#FDF2F2",
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  modalErrorText: {
    fontSize: Typography.sizes.xs,
    color: Palette.error,
  },
  modalInputGroup: {
    marginBottom: Spacing.md,
  },
  modalInputLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.primaryText,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: Palette.cardMuted,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: Typography.sizes.sm,
    color: Palette.primaryText,
  },
  modalActions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: Palette.cardMuted,
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalCancelBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.secondaryText,
  },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: Palette.forestGreen,
    borderRadius: BorderRadius.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalSaveBtnText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.white,
  },
});
