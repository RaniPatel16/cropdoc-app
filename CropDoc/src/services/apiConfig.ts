/**
 * CropDoc - Backend Network Configuration (apiConfig.ts)
 * 
 * WHY THIS FILE EXISTS:
 * When testing on a physical smartphone (via Expo Go), `localhost` refers to the phone itself,
 * not the developer's laptop where the Node.js Express server is running.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Automatic IP Discovery: We use `Constants.expoConfig?.hostUri` to dynamically read the
 *    laptop's local Wi-Fi IP address. This avoids hardcoding IP addresses.
 * 2. Web Support: Uses `window.location.hostname` so web browsers automatically connect to port 5000.
 * 3. Android Emulator: Uses `10.0.2.2:5000` which is the special Android loopback address to the host PC.
 * 4. Fallback Safety: Maintains fallback endpoints so the app continues working across environments.
 */

import { Platform } from "react-native";
import Constants from "expo-constants";

function resolveDefaultBaseUrl(): string {
  // 1. On Web: dynamically use the current browser hostname
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      return `http://${host}:5000`;
    }
    return "http://localhost:5000";
  }

  // 2. In React Native Development (Expo Go / Metro): resolve laptop local IP
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;

  if (hostUri) {
    const ip = hostUri.split(":")[0];
    if (ip && ip !== "localhost" && ip !== "127.0.0.1") {
      return `http://${ip}:5000`;
    }
  }

  // 3. In Android Emulator during local development (__DEV__)
  if (__DEV__ && Platform.OS === "android") {
    return "http://10.0.2.2:5000";
  }

  // 4. Production Standalone APK / Installed App:
  // Must point to the deployed cloud backend URL so phones anywhere in the world can connect!
  return "https://cropdoc-app.vercel.app";
}

const resolvedUrl = resolveDefaultBaseUrl();
const CLOUD_URL = "https://cropdoc-app.vercel.app";

export const API_CONFIG = {
  baseURL: CLOUD_URL,
  fallbackURLs: [
    CLOUD_URL,
    resolvedUrl,
    "http://localhost:5000",
    "http://10.0.2.2:5000",
  ].filter((item, index, self) => self.indexOf(item) === index),
  timeoutMs: 60000,
  maxImageSizeBytes: 5 * 1024 * 1024,
  allowedMimeTypes: ["image/jpeg", "image/png"],
};
