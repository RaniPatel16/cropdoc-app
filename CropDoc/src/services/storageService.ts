/**
 * CropDoc - Local Storage & Cloud Synchronization Service (storageService.ts)
 * 
 * WHY THIS FILE EXISTS:
 * This service handles saving, reading, and deleting scan records, bookmarked diseases,
 * and generated PDF reports on the device.
 * 
 * WHY WE WROTE THIS CODE:
 * 1. Offline-First Architecture: Farmers often scan crops in rural fields with poor cellular connectivity.
 *    We save everything to the phone's `AsyncStorage` first so records are accessible offline immediately.
 * 2. User Data Isolation (`getScopedKey`): Appends the user's ID to storage keys (e.g. `@cropdoc_scan_history_userId`).
 *    This ensures that if another user logs into the device, their scan history remains completely private.
 * 3. Silent Cloud Synchronization: If an internet connection and JWT token exist, changes are synced
 *    to MongoDB Atlas in the background.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_CONFIG } from "./apiConfig";

// ----------------------------------------------------
// Active User Scope for Data Isolation
// ----------------------------------------------------
let currentActiveUserId: string | null = null;
let currentActiveToken: string | null = null;

export function setActiveUserStorage(userId: string | null, token: string | null = null) {
  currentActiveUserId = userId;
  currentActiveToken = token;
}

function getScopedKey(baseKey: string): string {
  if (currentActiveUserId) {
    return `${baseKey}_${currentActiveUserId}`;
  }
  return baseKey;
}

// ----------------------------------------------------
// History Record Interface
// ----------------------------------------------------
export interface HistoryRecord {
  id: string;
  imageUri: string | null;
  crop: string;
  disease: string;
  confidence: number;
  date: string;
}

const STORAGE_KEY = "@cropdoc_scan_history";

// ----------------------------------------------------
// 1. Get all saved history for current user
// ----------------------------------------------------
export async function getScanHistory(): Promise<HistoryRecord[]> {
  try {
    const key = getScopedKey(STORAGE_KEY);
    const jsonString = await AsyncStorage.getItem(key);
    let localRecords: HistoryRecord[] = [];
    if (jsonString != null) {
      localRecords = JSON.parse(jsonString);
    }

    // Attempt cloud sync if authenticated and online
    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/history`, {
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then(async (data) => {
          if (data && data.success && Array.isArray(data.history)) {
            await AsyncStorage.setItem(key, JSON.stringify(data.history));
          }
        })
        .catch(() => {});
    }

    return localRecords;
  } catch (error) {
    console.log("Error loading scan history:", error);
    return [];
  }
}

// ----------------------------------------------------
// 2. Save a new scan record for current user
// ----------------------------------------------------
export async function saveScanRecord(
  newRecord: HistoryRecord
): Promise<HistoryRecord> {
  try {
    const key = getScopedKey(STORAGE_KEY);
    const currentHistory = await getScanHistory();
    const updatedHistory = [newRecord, ...currentHistory];

    await AsyncStorage.setItem(key, JSON.stringify(updatedHistory));

    // Sync to cloud if authenticated
    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/history`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentActiveToken}`,
        },
        body: JSON.stringify({
          scanId: newRecord.id,
          crop: newRecord.crop,
          disease: newRecord.disease,
          confidence: newRecord.confidence,
          imageUri: newRecord.imageUri,
          date: newRecord.date,
        }),
      }).catch(() => {});
    }
  } catch (error) {
    console.log("Error saving scan record:", error);
  }
  return newRecord;
}

// ----------------------------------------------------
// 3. Clear all scan history for current user
// ----------------------------------------------------
export async function clearScanHistory(): Promise<void> {
  try {
    const key = getScopedKey(STORAGE_KEY);
    await AsyncStorage.removeItem(key);

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/history`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      }).catch(() => {});
    }
  } catch (error) {
    console.log("Error clearing scan history:", error);
  }
}

// ----------------------------------------------------
// 3b. Delete single scan record
// ----------------------------------------------------
export async function deleteScanRecord(recordId: string): Promise<void> {
  try {
    const key = getScopedKey(STORAGE_KEY);
    const currentHistory = await getScanHistory();
    const updated = currentHistory.filter((item) => item.id !== recordId);
    await AsyncStorage.setItem(key, JSON.stringify(updated));

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/history/${encodeURIComponent(recordId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      }).catch(() => {});
    }
  } catch (error) {
    console.log("Error deleting scan record:", error);
  }
}

// ----------------------------------------------------
// Saved / Favorite Diseases Interface & Storage
// ----------------------------------------------------
export interface SavedDisease {
  id: string;
  crop: string;
  disease: string;
  symptoms: string[];
  savedAt: string;
}

const SAVED_DISEASES_KEY = "@cropdoc_saved_diseases";

export function generateSavedDiseaseId(crop: string, disease: string): string {
  return `${crop.trim().toLowerCase()}_${disease.trim().toLowerCase()}`;
}

export async function getSavedDiseases(): Promise<SavedDisease[]> {
  try {
    const key = getScopedKey(SAVED_DISEASES_KEY);
    const jsonString = await AsyncStorage.getItem(key);
    let localList: SavedDisease[] = [];
    if (jsonString != null) {
      localList = JSON.parse(jsonString);
    }

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/saved-diseases`, {
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then(async (data) => {
          if (data && data.success && Array.isArray(data.savedDiseases)) {
            await AsyncStorage.setItem(key, JSON.stringify(data.savedDiseases));
          }
        })
        .catch(() => {});
    }

    return localList;
  } catch (error) {
    console.log("Error loading saved diseases:", error);
    return [];
  }
}

export async function isDiseaseSaved(
  crop: string,
  disease: string
): Promise<boolean> {
  if (!crop || !disease) return false;
  const targetId = generateSavedDiseaseId(crop, disease);
  const current = await getSavedDiseases();
  return current.some((item) => item.id === targetId);
}

export async function saveFavoriteDisease(
  diseaseItem: Omit<SavedDisease, "savedAt">
): Promise<boolean> {
  try {
    const key = getScopedKey(SAVED_DISEASES_KEY);
    const current = await getSavedDiseases();
    const targetId =
      diseaseItem.id ||
      generateSavedDiseaseId(diseaseItem.crop, diseaseItem.disease);

    if (current.some((item) => item.id === targetId)) {
      return false;
    }

    const newRecord: SavedDisease = {
      ...diseaseItem,
      id: targetId,
      savedAt: new Date().toISOString(),
    };

    const updated = [newRecord, ...current];
    await AsyncStorage.setItem(key, JSON.stringify(updated));

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/saved-diseases`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentActiveToken}`,
        },
        body: JSON.stringify(newRecord),
      }).catch(() => {});
    }

    return true;
  } catch (error) {
    console.log("Error saving favorite disease:", error);
    return false;
  }
}

export async function removeFavoriteDisease(id: string): Promise<boolean> {
  try {
    const key = getScopedKey(SAVED_DISEASES_KEY);
    const current = await getSavedDiseases();
    const updated = current.filter((item) => item.id !== id);
    await AsyncStorage.setItem(key, JSON.stringify(updated));

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/saved-diseases/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      }).catch(() => {});
    }

    return true;
  } catch (error) {
    console.log("Error removing favorite disease:", error);
    return false;
  }
}

// ----------------------------------------------------
// PDF Diagnosis Reports Interface & Storage
// ----------------------------------------------------
export interface PdfReportRecord {
  id: string;
  crop: string;
  disease: string;
  confidence: number;
  isHealthy: boolean;
  date: string;
  reportData: any;
}

const PDF_REPORTS_KEY = "@cropdoc_pdf_reports";

export async function getPdfReports(): Promise<PdfReportRecord[]> {
  try {
    const key = getScopedKey(PDF_REPORTS_KEY);
    const jsonString = await AsyncStorage.getItem(key);
    let localReports: PdfReportRecord[] = [];
    if (jsonString != null) {
      localReports = JSON.parse(jsonString);
    }

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/reports`, {
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then(async (data) => {
          if (data && data.success && Array.isArray(data.reports)) {
            await AsyncStorage.setItem(key, JSON.stringify(data.reports));
          }
        })
        .catch(() => {});
    }

    return localReports;
  } catch (error) {
    console.log("Error loading PDF reports:", error);
    return [];
  }
}

export async function savePdfReportRecord(
  record: PdfReportRecord
): Promise<void> {
  try {
    const key = getScopedKey(PDF_REPORTS_KEY);
    const current = await getPdfReports();
    const filtered = current.filter((item) => item.id !== record.id);
    const updated = [record, ...filtered];
    await AsyncStorage.setItem(key, JSON.stringify(updated));

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentActiveToken}`,
        },
        body: JSON.stringify(record),
      }).catch(() => {});
    }
  } catch (error) {
    console.log("Error saving PDF report record:", error);
  }
}

export async function deletePdfReportRecord(id: string): Promise<void> {
  try {
    const key = getScopedKey(PDF_REPORTS_KEY);
    const current = await getPdfReports();
    const updated = current.filter((item) => item.id !== id);
    await AsyncStorage.setItem(key, JSON.stringify(updated));

    if (currentActiveToken) {
      fetch(`${API_CONFIG.baseURL}/api/user/reports/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentActiveToken}` },
      }).catch(() => {});
    }
  } catch (error) {
    console.log("Error deleting PDF report record:", error);
  }
}
