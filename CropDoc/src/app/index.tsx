/**
 * CropDoc - Application Entry & Splash Loading Screen
 * 
 * When the app launches, this screen:
 * 1. Displays the official CropDoc logo with smooth fade-in animation.
 * 2. Checks user authentication state from AuthContext (stored JWT).
 * 3. Automatically redirects:
 *    - To /(tabs)/home if the user is already authenticated.
 *    - To /welcome if the user is not authenticated.
 */

import React, { useEffect, useRef } from "react";
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Text,
  Image,
  Animated,
  Dimensions,
} from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { Palette, Typography, Spacing } from "../constants/theme";

const { width } = Dimensions.get("window");
const LOGO_SIZE = Math.min(width * 0.58, 240);

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  // Entrance animation for splash logo
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 30,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.splashContainer}>
        <Animated.View
          style={[
            styles.brandWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Official CropDoc Brand Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/cropdoc-logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Activity Loader */}
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={Palette.darkGreen} />
            <Text style={styles.loadingText}>Initializing CropDoc...</Text>
          </View>
        </Animated.View>
      </View>
    );
  }

  // Redirect based on authentication status
  if (isAuthenticated) {
    return <Redirect href="/(tabs)/home" />;
  }

  return <Redirect href="/welcome" />;
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: Palette.appBackground,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  brandWrapper: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  logoContainer: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: 36,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.cardBackground,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: Palette.border,
    padding: 8,
  },
  logoImage: {
    width: "100%",
    height: "100%",
  },
  loaderContainer: {
    alignItems: "center",
    marginTop: Spacing["2xl"],
    gap: Spacing.sm,
  },
  loadingText: {
    fontSize: Typography.sizes.xs,
    fontWeight: "700",
    color: Palette.secondaryText,
    letterSpacing: 0.3,
  },
});
