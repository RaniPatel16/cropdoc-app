/**
 * CropDoc - Root Application Layout (_layout.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * In Expo Router, this file acts as the top-level wrapper (equivalent to App.tsx in standard React Native).
 * Any component, provider, or styling placed here persists across all screens in the app.
 * 
 * WHAT WE WRITE HERE AND WHY:
 * 1. LanguageProvider: Wraps all screens so every component can access trilingual translations (EN, HI, GU).
 * 2. AuthProvider: Provides global user authentication state (logged in user details, login/logout functions).
 * 3. StatusBar: Controls the mobile battery/clock status bar color (dark text for clean visibility).
 * 4. Stack Navigator: Manages smooth slide transitions between screens and hardware back button handling.
 */

import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LanguageProvider } from "../context/LanguageContext";
import { AuthProvider } from "../context/AuthContext";

export default function RootLayout() {
  return (
    // 1. Language context wrapper: provides instant language switching (English, Hindi, Gujarati)
    <LanguageProvider>
      <AuthProvider>
        {/* 3. System status bar appearance */}
        <StatusBar style="dark" />

        {/* 4. Native Stack Navigator: defines screen routes and smooth right-to-left slide animations */}
        <Stack
          screenOptions={{
            headerShown: false, //  for better UX
            animation: "slide_from_right", 
          }}
        >
          {/* Splash & Auth Redirection Gate */}
          <Stack.Screen name="index" options={{ headerShown: false }} />

          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />

          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          <Stack.Screen name="result" options={{ headerShown: false }} />

          {/* Secondary Features & Account Screens */}
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="saved-diseases" options={{ headerShown: false }} />
          <Stack.Screen name="reports" options={{ headerShown: false }} />
          <Stack.Screen name="how-it-works" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="about" options={{ headerShown: false }} />
        </Stack>
      </AuthProvider>
    </LanguageProvider>
  );
}
