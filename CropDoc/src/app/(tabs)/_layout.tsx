/**
 * CropDoc - Bottom Navigation Tabs Layout (_layout.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * This file creates the persistent bottom tab bar for the 4 core sections of the app:
 * 1. Home (Dashboard): Personalized greetings, recent scans, daily care, and quick actions.
 * 2. Scan (Camera Scanner): Elevated center button with prominent visual emphasis for quick leaf capture.
 * 3. History (Scan Logs): Offline & cloud-synced database of all past diagnoses.
 * 4. Crop Tips (Knowledge Base): Curated farming best practices, organic treatments, and pest management.
 * 
 * WHY WE WROTE THIS CODE:
 * - Uses Expo Router's `<Tabs>` component to provide fast, native navigation without unmounting tabs.
 * - Dynamic tab titles connect to `t("tab*")` so labels automatically translate to English, Hindi, or Gujarati.
 * - Center "Scan" button is styled as an elevated bubble (`scanBubble`) to make the core camera feature accessible in 1 tap.
 */

import React from "react";
import { Tabs } from "expo-router";
import { View, Text, StyleSheet, Platform } from "react-native";
import { useLanguage } from "../../context/LanguageContext";
import { Palette, Typography, BorderRadius, Shadows } from "../../constants/theme";

export default function TabLayout() {
  // Access multi-language dictionary for translated tab labels
  const { t } = useLanguage();

  return (
    <Tabs
      screenOptions={{
        headerShown: false, // We use custom headers inside each screen for better visual control
        tabBarActiveTintColor: Palette.forestGreen,
        tabBarInactiveTintColor: Palette.secondaryText,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      {/* 1. Home Tab: Central Dashboard */}
      <Tabs.Screen
        name="home"
        options={{
          title: t("tabHome") || "Home",
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerActive,
              ]}
            >
              <Text style={styles.tabIcon}>🏠</Text>
            </View>
          ),
        }}
      />

      {/* 2. Scan Tab: Elevated Center Action Button for Leaf Disease Diagnosis */}
      <Tabs.Screen
        name="scan"
        options={{
          title: t("tabScan") || "Scan",
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.scanBubble,
                focused && styles.scanBubbleActive,
              ]}
            >
              <Text style={styles.scanTabIcon}>📷</Text>
            </View>
          ),
          tabBarLabelStyle: styles.scanLabelStyle,
        }}
      />

      {/* 3. History Tab: Past Scans & Diagnostics Archive */}
      <Tabs.Screen
        name="history"
        options={{
          title: t("tabHistory") || "History",
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerActive,
              ]}
            >
              <Text style={styles.tabIcon}>📋</Text>
            </View>
          ),
        }}
      />

      {/* 4. Crop Tips Tab: Agronomy Best Practices & Organic Farming Guides */}
      <Tabs.Screen
        name="tips"
        options={{
          title: t("tabTips") || "Crop Tips",
          tabBarIcon: ({ focused }) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.iconContainerActive,
              ]}
            >
              <Text style={styles.tabIcon}>🌿</Text>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Palette.white,
    borderTopWidth: 1,
    borderTopColor: Palette.border,
    height: Platform.OS === "ios" ? 88 : 68,
    paddingTop: 6,
    paddingBottom: Platform.OS === "ios" ? 28 : 8,
    elevation: 8,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  tabBarItem: {
    paddingVertical: 2,
  },
  tabBarLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    marginTop: 2,
  },
  scanLabelStyle: {
    fontSize: Typography.sizes.xs,
    fontWeight: "800",
    color: Palette.forestGreen,
    marginTop: 2,
  },
  iconContainer: {
    width: 38,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.pill,
  },
  iconContainerActive: {
    backgroundColor: Palette.softMint,
  },
  tabIcon: {
    fontSize: 19,
  },
  scanBubble: {
    width: 44,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.softMint,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#C8E4D3",
  },
  scanBubbleActive: {
    backgroundColor: Palette.forestGreen,
    borderColor: Palette.forestGreen,
    elevation: 4,
    shadowColor: Palette.forestGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  scanTabIcon: {
    fontSize: 20,
  },
});
