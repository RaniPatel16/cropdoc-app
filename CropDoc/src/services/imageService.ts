/**
 * CropDoc - Image Upload & Diagnosis Service (imageService.ts)
 * 
 * WHY THIS FILE EXISTS:
 * This service packages the captured leaf photo and selected crop name into an HTTP multipart/form-data
 * request and uploads it to the Node.js Express backend endpoint (`POST /api/diagnose`).
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Cross-Platform Upload Handling:
 *    - On Web: Converts data URIs to standard browser `Blob`/`File` objects.
 *    - On Mobile (iOS/Android): Uses `expo-file-system` uploadAsync to stream the file directly from device storage.
 * 2. Timeout Protection: Uses `AbortController` (45-second timeout) so the app never freezes indefinitely
 *    if the farmer experiences weak network reception.
 * 3. Multer Compatibility: Ensures MIME type is sent as `image/jpeg` so backend Multer correctly receives the buffer.
 */

import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { API_CONFIG } from "./apiConfig";

// Helper to convert base64/dataURI to a proper Blob on Web
function dataURItoBlob(dataURI: string): Blob {
  const split = dataURI.split(",");
  const byteString = atob(split[1]);
  const mimeString = split[0].split(":")[1].split(";")[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

// Upload image to backend and get diagnosis across Android, iOS and Web
export async function analyzeLeafImage(
  imageUri: string,
  crop: string
) {
  if (!imageUri) {
    throw new Error("Please select an image.");
  }

  const candidateBases: string[] = [
    API_CONFIG.baseURL,
    ...(API_CONFIG.fallbackURLs || []).filter((u) => u !== API_CONFIG.baseURL),
  ];

  let lastError = "Analysis failed. Please check your internet connection.";

  // 1. Web Platform Implementation (standard fetch + FormData with multi-endpoint fallback)
  if (Platform.OS === "web") {
    let blob: Blob;

    if (imageUri.startsWith("data:")) {
      blob = dataURItoBlob(imageUri);
    } else {
      const imageResponse = await fetch(imageUri);
      blob = await imageResponse.blob();
    }

    // Ensure the blob has jpeg mime type so backend multer accepts it
    const file = new File([blob], "leaf_upload.jpg", {
      type: blob.type || "image/jpeg",
    });

    for (const base of candidateBases) {
      const formData = new FormData();
      formData.append("crop", crop || "");
      formData.append("image", file);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs || 45000);

      try {
        const response = await fetch(`${base}/api/diagnose`, {
          method: "POST",
          body: formData,
          signal: controller.signal,
        });

        clearTimeout(timeout);

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
          lastError = data.message || `Analysis failed with status ${response.status}.`;
          continue;
        }

        // Successfully diagnosed! Cache working base URL
        API_CONFIG.baseURL = base;
        return data;
      } catch (err: any) {
        clearTimeout(timeout);
        if (err.name === "AbortError") {
          lastError = "Diagnosis timed out. The server took too long to respond.";
        } else {
          lastError = err.message || "Network request failed.";
        }
        continue;
      }
    }

    throw new Error(lastError);
  }

  // 2. Native Mobile Platform Implementation (Android & iOS via FileSystem with fallback)
  for (const base of candidateBases) {
    try {
      const response = await FileSystem.uploadAsync(
        `${base}/api/diagnose`,
        imageUri,
        {
          httpMethod: "POST",
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: "image",
          mimeType: "image/jpeg",
          parameters: {
            crop: crop,
          },
        }
      );

      const data = JSON.parse(response.body);

      if (response.status >= 200 && response.status < 300 && data.success) {
        API_CONFIG.baseURL = base;
        return data;
      }

      lastError = data.message || `Image upload failed with status ${response.status}.`;
    } catch (err: any) {
      lastError = err.message || "Upload request failed.";
      continue;
    }
  }

  throw new Error(lastError);
}
