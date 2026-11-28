import React from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  Platform,
  Text,
  TouchableOpacity,
} from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useResponsive } from "../hooks/useResponsive";
import { Palette, Typography, Spacing, BorderRadius, Shadows } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  maxWidth?: number;
  showDesktopNav?: boolean;
}

export function ResponsiveContainer({
  children,
  style,
  maxWidth = 1120,
  showDesktopNav = true,
}: ResponsiveContainerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isDesktop, isTablet, width } = useResponsive();
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const isWide = isDesktop || isTablet;

  const navItems = [
    { label: t("tabHome") || "Home", path: "/(tabs)/home", icon: "🏠" },
    { label: t("tabScan") || "Scan Leaf", path: "/(tabs)/scan", icon: "📷" },
    { label: t("tabHistory") || "History", path: "/(tabs)/history", icon: "📋" },
    { label: t("tabTips") || "Crop Tips", path: "/(tabs)/tips", icon: "🌿" },
    { label: t("drawerSaved") || "Favorites", path: "/saved-diseases", icon: "⭐" },
    { label: t("drawerReports") || "Reports", path: "/reports", icon: "📄" },
  ];

  const handleToggleLang = () => {
    const nextLang = language === "en" ? "hi" : language === "hi" ? "gu" : "en";
    setLanguage(nextLang);
  };

  return (
    <View style={styles.outerWrapper}>
      {/* Desktop Top Navigation Bar (Visible only on wide desktop screens) */}
      {showDesktopNav && isDesktop && (
        <View style={styles.desktopNavbar}>
          <View style={[styles.desktopNavInner, { maxWidth }]}>
            {/* Logo */}
            <TouchableOpacity
              style={styles.desktopLogoRow}
              onPress={() => router.push("/(tabs)/home")}
              activeOpacity={0.8}
            >
              <View style={styles.desktopLogoBadge}>
                <Text style={styles.desktopLogoEmoji}>🌱</Text>
              </View>
              <View>
                <Text style={styles.desktopLogoTitle}>CropDoc</Text>
                <Text style={styles.desktopLogoSubtitle}>Smart Agricultural AI</Text>
              </View>
            </TouchableOpacity>

            {/* Nav Links */}
            <View style={styles.desktopNavLinks}>
              {navItems.map((item) => {
                const isActive = pathname.startsWith(item.path.replace("/(tabs)", ""));
                return (
                  <TouchableOpacity
                    key={item.path}
                    style={[
                      styles.desktopNavLink,
                      isActive && styles.desktopNavLinkActive,
                    ]}
                    onPress={() => router.push(item.path as any)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.desktopNavIcon}>{item.icon}</Text>
                    <Text
                      style={[
                        styles.desktopNavText,
                        isActive && styles.desktopNavTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Right Tools: Language & Profile */}
            <View style={styles.desktopRightTools}>
              <TouchableOpacity
                style={styles.desktopLangBtn}
                onPress={handleToggleLang}
                activeOpacity={0.8}
              >
                <Text style={styles.desktopLangText}>
                  🌐 {language === "en" ? "English" : language === "hi" ? "हिंदी" : "ગુજરાતી"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.desktopProfileBtn}
                onPress={() => router.push("/profile")}
                activeOpacity={0.8}
              >
                <View style={styles.desktopAvatar}>
                  <Text style={styles.desktopAvatarText}>
                    {user?.name ? user.name.charAt(0).toUpperCase() : "🌾"}
                  </Text>
                </View>
                <Text style={styles.desktopUserName} numberOfLines={1}>
                  {user?.name?.split(" ")[0] || "Profile"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Main Content Area constrained on desktop/tablet */}
      <View
        style={[
          styles.innerContainer,
          isWide && {
            maxWidth,
            alignSelf: "center",
            width: "100%",
          },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    flex: 1,
    backgroundColor: Palette.warmCream,
    width: "100%",
  },
  innerContainer: {
    flex: 1,
    width: "100%",
  },
  desktopNavbar: {
    backgroundColor: Palette.white,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
    paddingVertical: 12,
    paddingHorizontal: 24,
    ...Shadows.subtle,
    zIndex: 100,
  },
  desktopNavInner: {
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  desktopLogoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  desktopLogoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Palette.softMint,
    alignItems: "center",
    justifyContent: "center",
  },
  desktopLogoEmoji: {
    fontSize: 20,
  },
  desktopLogoTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: Palette.forestGreen,
    letterSpacing: -0.3,
  },
  desktopLogoSubtitle: {
    fontSize: 10,
    fontWeight: "600",
    color: Palette.secondaryText,
  },
  desktopNavLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  desktopNavLink: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    gap: 6,
  },
  desktopNavLinkActive: {
    backgroundColor: Palette.softMint,
  },
  desktopNavIcon: {
    fontSize: 15,
  },
  desktopNavText: {
    fontSize: 13,
    fontWeight: "600",
    color: Palette.secondaryText,
  },
  desktopNavTextActive: {
    color: Palette.forestGreen,
    fontWeight: "800",
  },
  desktopRightTools: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  desktopLangBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.cardMuted,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  desktopLangText: {
    fontSize: 12,
    fontWeight: "700",
    color: Palette.forestGreen,
  },
  desktopProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.pill,
    backgroundColor: Palette.softMint,
    gap: 8,
  },
  desktopAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.forestGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  desktopAvatarText: {
    fontSize: 13,
    fontWeight: "800",
    color: Palette.white,
  },
  desktopUserName: {
    fontSize: 13,
    fontWeight: "700",
    color: Palette.forestGreen,
    maxWidth: 90,
  },
});
