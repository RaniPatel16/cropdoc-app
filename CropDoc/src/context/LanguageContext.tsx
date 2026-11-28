/**
 * CropDoc - Multi-Language Localization Engine (LanguageContext.tsx)
 * 
 * WHY THIS FILE EXISTS:
 * Agriculture in India relies on regional languages. Rural farmers often cannot read English.
 * This context provides instant trilingual support:
 * - English (en)
 * - Hindi / हिन्दी (hi)
 * - Gujarati / ગુજરાતી (gu)
 * 
 * WHY WE WROTE THIS CODE:
 * 1. React Context: Any screen calls `const { t, setLanguage } = useLanguage()` to access translations.
 * 2. Instant Zero-Reload Switch: When the farmer taps the language selector, all screens update instantaneously.
 * 3. AsyncStorage Persistence: Remembers the user's selected language across app restarts.
 * 4. Fallback Safety: If a translation key is missing in Hindi/Gujarati, `t(key)` gracefully falls back
 *    to English so the UI never displays broken or blank labels.
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type LanguageCode = "en" | "gu" | "hi";

export interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => Promise<void>;
  t: (key: string) => string;
}

const LANGUAGE_STORAGE_KEY = "@cropdoc_app_language";

export const translations: Record<LanguageCode, Record<string, string>> = {
  en: {
    // Navigation & Tabs
    tabHome: "Home",
    tabScan: "Scan",
    tabHistory: "History",
    tabTips: "Crop Tips",
    
    // Side Drawer
    drawerHome: "Home",
    drawerScan: "Scan Leaf",
    drawerHistory: "Scan History",
    drawerSaved: "Saved Diseases",
    drawerReports: "Diagnosis Reports",
    drawerTips: "Crop Tips",
    drawerHowItWorks: "How It Works",
    drawerSettings: "Settings",
    drawerAbout: "About CropDoc",
    drawerLanguage: "Language / ભાષા / भाषा",
    drawerProfile: "My Profile",
    drawerLogout: "Log Out",

    // Auth Translations
    authWelcomeTitle: "CropDoc AI",
    authWelcomeSubtitle: "Smart crop disease detection and precision farming assistance.",
    login: "Log In",
    signup: "Create Account",
    fullName: "Full Name",
    emailAddress: "Email Address",
    mobileNumber: "Mobile Number (Optional)",
    password: "Password",
    confirmPassword: "Confirm Password",
    alreadyHaveAccount: "Already have an account?",
    dontHaveAccount: "Don't have an account?",
    profile: "My Profile",
    editProfile: "Edit Profile",
    saveChanges: "Save Changes",
    logout: "Log Out",
    logoutConfirm: "Are you sure you want to log out from CropDoc?",
    
    // Home Screen
    welcome: "Welcome to",
    keepCropsHealthy: "Keep Your Crops Healthy",
    heroTitle: "Your crops deserve better care.",
    heroSubtitle: "Detect crop diseases early and get helpful treatment guidance.",
    scanYourCrop: "Scan Your Crop",
    heroDesc: "Identify crop leaf diseases quickly and get treatment recommendations with just one photo.",
    scanLeafNow: "Scan Leaf Now",
    newScan: "New Scan",
    takePhotoGallery: "Take photo / gallery",
    pastScans: "Past Scans",
    viewDiagnosisLog: "View diagnosis log",
    recentScan: "Recent Scan",
    whatCropDocCanDo: "What CropDoc Can Do",
    detectDisease: "Detect Disease",
    detectDiseaseDesc: "Identify common crop diseases from a single leaf photo.",
    treatmentAdvice: "Treatment Advice",
    treatmentAdviceDesc: "Get organic remedies and chemical fungicide suggestions.",
    preventionTips: "Prevention Tips",
    preventionTipsDesc: "Learn spacing, watering, and soil care best practices.",
    howItWorks: "How It Works",
    step1Title: "Scan a Leaf",
    step1Desc: "Snap a clear photo or pick one from your gallery.",
    step2Title: "Instant Analysis",
    step2Desc: "CropDoc checks the leaf for disease symptoms.",
    step3Title: "View Remedies",
    step3Desc: "Follow treatment steps to save your crop harvest.",
    quickActions: "Quick Actions",
    farmManagement: "Essential farm management",
    scanCropDesc: "Diagnose leaf disease",
    diagnosisHistory: "Diagnosis History",
    diseaseLibrary: "Disease Library",
    savedReports: "Saved Reports",
    supportedCrops: "Supported Crops",
    tapCropToScan: "Tap crop to scan",
    dailyCropCare: "Daily Crop Care",
    exploreMore: "Explore More ➔",
    recentDiagnosis: "Recent Diagnosis",
    allRecords: "All Records ➔",
    takeFirstScan: "Take Your First Scan",
    farmerAdvisory: "Farmer Advisory",
    seasonalGuide: "Seasonal Guide",
    
    // Scan Screen
    scanTitle: "CropDoc - Scan Leaf",
    scanDescription: "Capture or select a crop leaf photo to identify its crop and possible diseases using AI.",
    takePhotoBtn: "Take Photo",
    chooseGalleryBtn: "Choose from Gallery",
    removeImageBtn: "Remove Image",
    selectCropOptional: "Select Crop (Optional)",
    selectCropHint: "You can select a crop as a hint, or leave it empty and let AI identify the crop automatically.",
    enterCropName: "Enter crop name",
    analyzingLeaf: "Analyzing your crop leaf...",
    analyzeLeafBtn: "Analyze Crop Leaf",
    capturePhotoBtn: "Capture Photo",
    cancelBtn: "Cancel",
    cameraPermissionNeeded: "Camera Permission Needed",
    cameraPermissionDesc: "CropDoc needs camera access so you can take clear leaf photos for disease diagnosis.",
    grantPermissionBtn: "Grant Permission",
    openSettingsBtn: "Open Settings",
    zoomLabel: "Zoom",
    positionLeafGuide: "Position the affected leaf clearly inside the frame.",
    autoDetectCrop: "Auto-Detect",
    otherCrop: "Other Crop",
    takePhoto: "Take Photo",
    fromGallery: "From Gallery",
    retake: "Retake",
    remove: "Remove",
    
    // History Screen
    historyTitle: "Scan History",
    clearBtn: "Clear",
    totalScans: "Total Scans",
    noScansYet: "No scans yet",
    noScansDesc: "Your analyzed crop scans will appear here.",
    startFirstScanBtn: "📷 Start Your First Scan",
    startNewScanBtn: "📷 Start New Scan",
    clearHistoryTitle: "Clear Scan History",
    clearHistoryMsg: "Are you sure you want to delete all saved scan history? This cannot be undone.",
    clearAllBtn: "Clear All",
    confidenceLabel: "Confidence",
    
    // Saved Diseases Screen
    savedDiseasesTitle: "Disease Library & Favorites",
    savedDiseasesCount: "Favorite Diseases Saved",
    noSavedDiseases: "No saved diseases",
    noSavedDiseasesDesc: "Bookmark diseases from your scan results to reference them here anytime.",
    scanCropLeafBtn: "📷 Scan a Crop Leaf",
    removeFavoriteTitle: "Remove Favorite",
    removeFavoriteMsg: "Remove this from your saved diseases?",
    removeBtn: "✕ Remove",
    keySymptoms: "Key Symptoms:",
    viewDiseaseInfo: "View Treatment Protocol ➔",
    
    // Diagnosis Reports Screen
    reportsTitle: "Diagnosis Reports",
    reportsCount: "Generated PDF Reports",
    noReportsYet: "No diagnosis reports yet",
    noReportsDesc: "When you download or export PDF reports from your scan diagnosis results, they will appear here for easy access.",
    openSharePdfBtn: "📄 Open & Share PDF",
    openingReport: "Opening Report...",
    deleteReportTitle: "Delete Report",
    deleteReportMsg: "Delete this diagnosis report?",
    deleteBtn: "✕ Delete",
    
    // Result Screen
    diagnosisResultTitle: "Diagnosis Result",
    analysisResultTitle: "Analysis Result",
    scannedLeafBadge: "📸 Scanned Leaf",
    notCropLeafBadge: "⚠️ Not a Crop Leaf",
    nonAgriBadge: "🌿 Non-Agricultural Plant",
    unableToAnalyze: "Unable to Analyze",
    tipsForScan: "💡 Tips for a Successful Scan",
    tryAgainBtn: "🔄 Try Again",
    backToHomeBtn: "🏠 Back to Home",
    nonAgriPlant: "Non-Agricultural Plant",
    scanAgriLeafBtn: "🔄 Scan an Agricultural Leaf",
    confidenceAiEstimate: "AI confidence estimate",
    confidenceNotAvailable: "AI confidence score not available",
    lowConfidenceWarning: "⚠️ Low confidence. A clearer image and expert confirmation are recommended.",
    saveToFavorites: "☆ Save to Favorites",
    savedInFavorites: "★ Saved in Favorites",
    addToFavorites: "☆ Add to Favorites",
    plantHealthStatus: "🌱 Plant Health Status",
    visualObservations: "🌿 Visual Observations",
    visibleSymptoms: "🔍 Visible Symptoms",
    possibleCauses: "🦠 Possible Causes",
    favourableConditions: "🌦️ Favourable Conditions",
    preventionMethods: "🛡️ Prevention & Cultural Methods",
    safeManagementAdvice: "🌿 Safe Management Advice",
    aboutThisDisease: "📖 About This Disease",
    treatmentManagement: "🌿 Treatment & Management",
    preventionTipsSection: "🛡️ Prevention Tips",
    remediesTreatment: "Remedies & Treatment",
    symptomsObserved: "Symptoms Observed",
    preventiveMeasures: "Preventive Measures",
    causesWeather: "Causes & Weather",
    tabAll: "📋 Full Report",
    tabRemedies: "💊 Remedies & Treatment",
    tabSymptoms: "🔍 Symptoms",
    tabPrevention: "🛡️ Prevention",
    tabCauses: "🌦️ Causes",
    confidenceEstimate: "AI Confidence Estimate",
    verifiedDatabase: "🛡️ Verified Database",
    aiDiagnosis: "🤖 AI Diagnosis",
    healthyLeaf: "Healthy Leaf",
    diseaseDetected: "Disease Detected",
    downloadPdfReport: "Download PDF Report",
    shareOnWhatsapp: "💬 Share on WhatsApp",
    shareDiagnosis: "↗ Share Diagnosis",
    scanAnotherLeaf: "Scan Another Leaf",
    disclaimerText: "AI visual estimate. Consult local Krishi Vigyan Kendra for field validation.",

    // Crop Tips Screen
    cropTipsTitle: "Crop Care Guides",
    farmingBestPractices: "Agronomy Knowledge Base",
    dailyCropCareAdvisory: "Daily Crop Care Advisory",
    tipIndicator: "Tip",
    of: "of",
    nextTip: "Next Tip",
    scanForDiagnosis: "Scan Leaf for Diagnosis",

    // Crop Care Tips: Rice
    tipRiceTitle: "Rice Blast & Brown Spot Care",
    tipRiceText: "Avoid excessive nitrogen fertilizer. Maintain balanced field drainage and rotate crops after harvest to break fungal spore cycles.",

    // Crop Care Tips: Wheat
    tipWheatTitle: "Wheat Rust & Foliar Care",
    tipWheatText: "Check undersides of leaves during cool, humid morning hours for yellow or brown rust pustules. Ensure proper seedling spacing for good air circulation.",

    // Crop Care Tips: Cotton
    tipCottonTitle: "Cotton Leaf Curl & Pest Defense",
    tipCottonText: "Control sucking pests like whiteflies and aphids early, as they transmit leaf curl virus. Use yellow sticky traps and organic neem spray.",

    // Crop Care Tips: Tomato
    tipTomatoTitle: "Preventing Tomato Early Blight",
    tipTomatoText: "Water tomato plants strictly at the soil base, not over the leaves. Mulch with clean straw to prevent soil-borne fungi from splashing up onto lower foliage.",

    // Crop Care Tips: Potato
    tipPotatoTitle: "Potato Late Blight Protection",
    tipPotatoText: "Ensure high soil hilling around potato ridges to shield developing tubers from fungal spore wash-down during seasonal rains.",

    // Crop Care Tips: Chilli
    tipChilliTitle: "Canopy Airflow & Pest Checks",
    tipChilliText: "Maintain adequate plant spacing for good airflow and monitor regularly for thrips and whiteflies, which are common vectors for chilli leaf curl.",

    // Settings
    settingsTitle: "Settings",
    languageSettings: "Language & Region",
    displayLanguage: "Display Language",
    selectLanguage: "Select Preferred Language",
    accountSection: "Account & Profile",
    alertsNotifications: "Alerts & Notifications",
    seasonalAlertsTitle: "Seasonal Disease Alerts",
    seasonalAlertsDesc: "Notify when weather creates high blight or fungal risk",
    soundVibrateTitle: "Diagnostic Sound & Vibration",
    soundVibrateDesc: "Haptic feedback when disease scan completes",
    appearanceTheme: "Appearance & Cache",
    offlineCacheTitle: "Offline Diagnostic Cache",
    offlineCacheDesc: "Keep core crop health models accessible offline",
    dataStorage: "Data & Storage",
    clearCacheTitle: "Clear App Cache",
    clearCacheDesc: "Frees up temporary images and device storage",
    serverConnection: "Server & Network Status",
    checkServerBtn: "Test Backend Connection",
    aboutSection: "About & Information",
    cropDocVersion: "CropDoc Version",
    viewHowItWorks: "How CropDoc Works",
    viewAboutCropDoc: "About CropDoc & Mission",
  },
  
  gu: {
    // Navigation & Tabs
    tabHome: "મુખ્ય પેજ",
    tabScan: "સ્કેન",
    tabHistory: "ઇતિહાસ",
    tabTips: "પાક ટિપ્સ",
    
    // Side Drawer
    drawerHome: "મુખ્ય પેજ",
    drawerScan: "પાંદડું સ્કેન કરો",
    drawerHistory: "સ્કેન ઇતિહાસ",
    drawerSaved: "સાચવેલા રોગો",
    drawerReports: "નિદાન રિપોર્ટ્સ",
    drawerTips: "પાક સંભાળ ટિપ્સ",
    drawerHowItWorks: "કેવી રીતે કાર્ય કરે છે",
    drawerSettings: "સેટિંગ્સ",
    drawerAbout: "ક્રોપડોક વિશે",
    drawerLanguage: "ભાષા બદલો",
    drawerProfile: "મારી પ્રોફાઇલ",
    drawerLogout: "લૉગ આઉટ",

    // Auth Translations
    authWelcomeTitle: "ક્રોપડોક AI",
    authWelcomeSubtitle: "સ્માર્ટ પાક રોગ નિદાન અને ખેતી સહાય.",
    login: "લૉગ ઇન",
    signup: "ખાતું બનાવો",
    fullName: "પૂરું નામ",
    emailAddress: "ઇમેઇલ સરનામું",
    mobileNumber: "મોબાઇલ નંબર (વૈકલ્પિક)",
    password: "પાસવર્ડ",
    confirmPassword: "પાસવર્ડ પુષ્ટિ કરો",
    alreadyHaveAccount: "પહેલેથી જ ખાતું છે?",
    dontHaveAccount: "ખાતું નથી?",
    profile: "મારી પ્રોફાઇલ",
    editProfile: "પ્રોફાઇલ સંપાદિત કરો",
    saveChanges: "ફેરફારો સાચવો",
    logout: "લૉગ આઉટ",
    logoutConfirm: "શું તમે ખરેખર ક્રોપડોકમાંથી લૉગ આઉટ કરવા માંગો છો?",
    
    // Home Screen
    welcome: "સ્વાગત છે",
    keepCropsHealthy: "તમારા પાકને તંદુરસ્ત રાખો",
    heroTitle: "તમારા પાકને વધુ સારી સંભાળની જરૂર છે.",
    heroSubtitle: "પાકના રોગોનું વહેલું નિદાન કરો અને ઉપયોગી ઉપચાર મેળવો.",
    scanYourCrop: "તમારો પાક સ્કેન કરો",
    heroDesc: "માત્ર એક ફોટોથી પાકના રોગોને ઓળખો અને યોગ્ય ઉપચાર મેળવો.",
    scanLeafNow: "પાંદડું સ્કેન કરો",
    newScan: "નવું સ્કેન",
    takePhotoGallery: "ફોટો લો / ગેલેરીમાંથી પસંદ કરો",
    pastScans: "પાછલા સ્કેન",
    viewDiagnosisLog: "ઇતિહાસ જુઓ",
    recentScan: "તાજેતરનું સ્કેન",
    whatCropDocCanDo: "ક્રોપડોક શું કરી શકે છે",
    detectDisease: "રોગની ઓળખ",
    detectDiseaseDesc: "એક પાંદડાના ફોટા પરથી રોગ ઓળખો.",
    treatmentAdvice: "ઉપચાર સલાહ",
    treatmentAdviceDesc: "સલામત ઓર્ગેનિક અને ભલામણ કરેલ ઉપાયો મેળવો.",
    preventionTips: "રોગ અટકાવવાની ટિપ્સ",
    preventionTipsDesc: "પાકનું અંતર, પાણી અને જમીનની સંભાળ શીખો.",
    howItWorks: "કેવી રીતે કાર્ય કરે છે",
    step1Title: "પાંદડું સ્કેન કરો",
    step1Desc: "રોગગ્રસ્ત પાંદડાનો સ્પષ્ટ ફોટો લો.",
    step2Title: "ત્વરિત તપાસ",
    step2Desc: "ક્રોપડોક પાંદડાના લક્ષણોની તપાસ કરે છે.",
    step3Title: "ઉપાયો મેળવો",
    step3Desc: "પાકને બચાવવા માટે ઉપાયો અનુસરો.",
    quickActions: "ઝડપી કાર્યો",
    farmManagement: "જરૂરી ખેતી સંચાલન",
    scanCropDesc: "પાંદડાના રોગનું નિદાન કરો",
    diagnosisHistory: "નિદાન ઇતિહાસ",
    diseaseLibrary: "રોગ લાઇબ્રેરી",
    savedReports: "સાચવેલા રિપોર્ટ્સ",
    supportedCrops: "સહાયક પાકો",
    tapCropToScan: "સ્કેન કરવા માટે પાક પસંદ કરો",
    dailyCropCare: "દૈનિક પાક સંભાળ",
    exploreMore: "વધુ જુઓ ➔",
    recentDiagnosis: "તાજેતરનું નિદાન",
    allRecords: "બધા રેકોર્ડ ➔",
    takeFirstScan: "પહેલું સ્કેન કરો",
    farmerAdvisory: "ખેડૂત સલાહ",
    seasonalGuide: "મોસમી માર્ગદર્શિકા",
    
    // Scan Screen
    scanTitle: "ક્રોપડોક - પાંદડું સ્કેન કરો",
    scanDescription: "AI દ્વારા પાક અને તેના સંભવિત રોગોને ઓળખવા માટે પાંદડાનો ફોટો લો અથવા પસંદ કરો.",
    takePhotoBtn: "કેમેરાથી ફોટો લો",
    chooseGalleryBtn: "ગેલેરીમાંથી પસંદ કરો",
    removeImageBtn: "ફોટો દૂર કરો",
    selectCropOptional: "પાક પસંદ કરો (વૈકલ્પિક)",
    selectCropHint: "તમે સંકેત તરીકે પાક પસંદ કરી શકો છો, અથવા ખાલી રાખી AI ને આપમેળે ઓળખવા દો.",
    enterCropName: "પાકનું નામ લખો",
    analyzingLeaf: "પાંદડાનું વિશ્લેષણ થઈ રહ્યું છે...",
    analyzeLeafBtn: "પાક પાંદડું તપાસો",
    capturePhotoBtn: "ફોટો લો",
    cancelBtn: "રદ કરો",
    cameraPermissionNeeded: "કેમેરા પરવાનગી જરૂરી છે",
    cameraPermissionDesc: "પાંદડાના સ્પષ્ટ ફોટા દ્વારા રોગ ઓળખવા માટે ક્રોપડોકને કેમેરાની પરવાનગી આપો.",
    grantPermissionBtn: "પરવાનગી આપો",
    openSettingsBtn: "સેટિંગ્સ ખોલો",
    zoomLabel: "ઝૂમ",
    positionLeafGuide: "અસરગ્રસ્ત પાંદડાને ફ્રેમની અંદર સ્પષ્ટ રીતે ગોઠવો.",
    autoDetectCrop: "આપોઆપ ઓળખ",
    otherCrop: "અન્ય પાક",
    takePhoto: "ફોટો લો",
    fromGallery: "ગેલેરીમાંથી",
    retake: "ફરી લો",
    remove: "દૂર કરો",
    
    // History Screen
    historyTitle: "સ્કેન ઇતિહાસ",
    clearBtn: "સાફ કરો",
    totalScans: "કુલ સ્કેન",
    noScansYet: "હજુ સુધી કોઈ સ્કેન નથી",
    noScansDesc: "તમારા દ્વારા તપાસાયેલા પાકના સ્કેન અહીં દેખાશે.",
    startFirstScanBtn: "📷 પહેલું સ્કેન શરૂ કરો",
    startNewScanBtn: "📷 નવું સ્કેન શરૂ કરો",
    clearHistoryTitle: "ઇતિહાસ સાફ કરો",
    clearHistoryMsg: "શું તમે ખરેખર બધો સ્કેન ઇતિહાસ કાઢી નાખવા માંગો છો? આ પાછું લાવી શકાશે નહીં.",
    clearAllBtn: "બધું કાઢી નાખો",
    confidenceLabel: "સચોટતા",
    
    // Saved Diseases Screen
    savedDiseasesTitle: "રોગ લાઇબ્રેરી અને પસંદગી",
    savedDiseasesCount: "સાચવેલા રોગોની સંખ્યા",
    noSavedDiseases: "કોઈ સાચવેલ રોગ નથી",
    noSavedDiseasesDesc: "તમારા સ્કેન પરિણામોમાંથી રોગોને અહીં સંદર્ભ માટે સાચવો.",
    scanCropLeafBtn: "📷 પાંદડું સ્કેન કરો",
    removeFavoriteTitle: "દૂર કરો",
    removeFavoriteMsg: "શું આ રોગને સાચવેલી યાદીમાંથી કાઢી નાખવો છે?",
    removeBtn: "✕ દૂર કરો",
    keySymptoms: "મુખ્ય લક્ષણો:",
    viewDiseaseInfo: "ઉપચાર માર્ગદર્શિકા જુઓ ➔",
    
    // Diagnosis Reports Screen
    reportsTitle: "નિદાન રિપોર્ટ્સ",
    reportsCount: "બનાવેલ PDF રિપોર્ટ્સ",
    noReportsYet: "હજુ કોઈ રિપોર્ટ નથી",
    noReportsDesc: "જ્યારે તમે સ્કેન પરિણામોમાંથી PDF રિપોર્ટ ડાઉનલોડ કરશો, તે અહીં દેખાશે.",
    openSharePdfBtn: "📄 PDF ખોલો અને શેર કરો",
    openingReport: "રિપોર્ટ ખુલી રહ્યો છે...",
    deleteReportTitle: "રિપોર્ટ કાઢી નાખો",
    deleteReportMsg: "શું આ નિદાન રિપોર્ટ કાઢી નાખવો છે?",
    deleteBtn: "✕ કાઢી નાખો",
    
    // Result Screen
    diagnosisResultTitle: "નિદાન પરિણામ",
    analysisResultTitle: "વિશ્લેષણ પરિણામ",
    scannedLeafBadge: "📸 તપાસેલ પાંદડું",
    notCropLeafBadge: "⚠️ પાકનું પાંદડું નથી",
    nonAgriBadge: "🌿 બિન-ખેતી છોડ",
    unableToAnalyze: "વિશ્લેષણ કરવામાં અસમર્થ",
    tipsForScan: "💡 સફળ સ્કેન માટે ટિપ્સ",
    tryAgainBtn: "🔄 ફરી પ્રયાસ કરો",
    backToHomeBtn: "🏠 મુખ્ય પેજ પર જાઓ",
    nonAgriPlant: "બિન-ખેતી છોડ",
    scanAgriLeafBtn: "🔄 ખેતી પાક પાંદડું સ્કેન કરો",
    confidenceAiEstimate: "AI અંદાજિત સચોટતા",
    confidenceNotAvailable: "સચોટતા સ્કોર ઉપલબ્ધ નથી",
    lowConfidenceWarning: "⚠️ ઓછી સચોટતા. સ્પષ્ટ ફોટો લેવો અને કૃષિ નિષ્ણાતની સલાહ લેવી હિતાવહ છે.",
    saveToFavorites: "☆ પસંદગીમાં સાચવો",
    savedInFavorites: "★ પસંદગીમાં સાચવેલ",
    addToFavorites: "☆ પસંદગીમાં ઉમેરો",
    plantHealthStatus: "🌱 પાક સ્વાસ્થ્ય સ્થિતિ",
    visualObservations: "🌿 જોયેલા લક્ષણો",
    visibleSymptoms: "🔍 દેખીતા લક્ષણો",
    possibleCauses: "🦠 સંભવિત કારણો",
    favourableConditions: "🌦️ અનુકૂળ પરિસ્થિતિઓ",
    preventionMethods: "🛡️ અટકાવવાના પગલાં",
    safeManagementAdvice: "🌿 સલામત વ્યવસ્થાપન સલાહ",
    aboutThisDisease: "📖 આ રોગ વિશે",
    treatmentManagement: "🌿 ઉપચાર અને વ્યવસ્થાપન",
    preventionTipsSection: "🛡️ નિવારણ ટિપ્સ",
    remediesTreatment: "ઉપચાર અને સંચાલન",
    symptomsObserved: "જોયેલા લક્ષણો",
    preventiveMeasures: "અટકાવવાના પગલાં",
    causesWeather: "કારણો અને હવામાન",
    tabAll: "📋 સંપૂર્ણ અહેવાલ",
    tabRemedies: "💊 ઉપચાર અને દવા",
    tabSymptoms: "🔍 લક્ષણો",
    tabPrevention: "🛡️ નિવારણ",
    tabCauses: "🌦️ કારણો",
    confidenceEstimate: "AI સચોટતા અંદાજ",
    verifiedDatabase: "🛡️ ચકાસાયેલ ડેટાબેઝ",
    aiDiagnosis: "🤖 AI નિદાન",
    healthyLeaf: "તંદુરસ્ત પાંદડું",
    diseaseDetected: "રોગ જોવા મળ્યો",
    downloadPdfReport: "PDF રિપોર્ટ ડાઉનલોડ કરો",
    shareOnWhatsapp: "💬 WhatsApp પર શેર કરો",
    shareDiagnosis: "↗ પરિણામ શેર કરો",
    scanAnotherLeaf: "બીજું પાંદડું સ્કેન કરો",
    disclaimerText: "AI દ્રશ્ય અંદાજ. ક્ષેત્ર ચકાસણી માટે કૃષિ વિજ્ઞાન કેન્દ્રનો સંપર્ક કરો.",

    // Crop Tips Screen
    cropTipsTitle: "પાક સંભાળ માર્ગદર્શિકા",
    farmingBestPractices: "ખેતી પદ્ધતિઓ અને ટિપ્સ",
    dailyCropCareAdvisory: "દૈનિક પાક સંભાળ સલાહ",
    tipIndicator: "ટિપ",
    of: "માંથી",
    nextTip: "આગલી ટિપ",
    scanForDiagnosis: "નિદાન માટે પાંદડું સ્કેન કરો",

    // Crop Care Tips: Rice
    tipRiceTitle: "ડાંગરમાં બ્લાસ્ટ અને ટપકાં રોગ નિયંત્રણ",
    tipRiceText: "વધુ પડતા યુરિયા ખાતરનો ઉપયોગ ટાળો. ખેતરમાં સારો નિતાર રાખો અને પાકની ફેરબદલી કરો.",

    // Crop Care Tips: Wheat
    tipWheatTitle: "ઘઉંમાં ગેરુ (રસ્ટ) રોગ સામે રક્ષણ",
    tipWheatText: "શિયાળામાં પાંદડાની નીચે પીળા કે કથ્થઈ રંગના ટપકાં તપાસો. છોડ વચ્ચે પૂરતી હવા-ઉજાસ રાખો.",

    // Crop Care Tips: Cotton
    tipCottonTitle: "કપાસમાં પાન વળવા અને જીવાત નિયંત્રણ",
    tipCottonText: "સૂક્ષ્મ જીવાતો જેમ કે સફેદ માખી અને મોલો-મશીનું સમયસર નિયંત્રણ કરો. પીળા સ્ટીકી ટ્રેપ લગાવો.",

    // Crop Care Tips: Tomato
    tipTomatoTitle: "ટામેટાંમાં વહેલા સુકારાથી બચાવ",
    tipTomatoText: "પાંદડા પર સીધું પાણી છાંટવાને બદલે મૂળ પાસે પાણી આપો. જમીન પર સૂકું ઘાસ પાથરી મલ્ચિંગ કરો.",

    // Crop Care Tips: Potato
    tipPotatoTitle: "બટાટામાં પાછોતરા સુકારા સામે રક્ષણ",
    tipPotatoText: "છોડના થડની આસપાસ ઊંચી માટી ચઢાવો જેથી કંદ સુધી રોગના જીવાણુ પહોંચી ન શકે.",

    // Crop Care Tips: Chilli
    tipChilliTitle: "મરચીમાં પાન કોકડાઈ જવાથી બચાવ",
    tipChilliText: "છોડ વચ્ચે યોગ્ય અંતર રાખો અને થ્રીપ્સ તથા માઈટ્સના નિયંત્રણ માટે લીમડાના તેલનો છંટકાવ કરો.",

    // Settings
    settingsTitle: "સેટિંગ્સ",
    languageSettings: "ભાષા અને પ્રદેશ",
    displayLanguage: "ભાષા",
    selectLanguage: "પસંદગીની ભાષા પસંદ કરો",
    accountSection: "ખાતું અને પ્રોફાઇલ",
    alertsNotifications: "સૂચનાઓ અને ચેતવણી",
    seasonalAlertsTitle: "મોસમી રોગ ચેતવણી",
    seasonalAlertsDesc: "જ્યારે હવામાન ફૂગ અથવા રોગનું જોખમ વધારે ત્યારે ચેતવણી આપો",
    soundVibrateTitle: "ધ્વનિ અને કંપન",
    soundVibrateDesc: "સ્કેન પૂર્ણ થાય ત્યારે હેપ્ટિક ફીડબેક",
    appearanceTheme: "ડેટા અને કેશ",
    offlineCacheTitle: "ઑફલાઇન નિદાન કેશ",
    offlineCacheDesc: "મુખ્ય પાક માહિતી ઇન્ટરનેટ વિના ઉપલબ્ધ રાખો",
    dataStorage: "ડેટા અને સંગ્રહ",
    clearCacheTitle: "કેશ સાફ કરો",
    clearCacheDesc: "હંગામી ડેટા અને જગ્યા ખાલી કરો",
    serverConnection: "સર્વર અને નેટવર્ક સ્થિતિ",
    checkServerBtn: "સર્વર કનેક્શન તપાસો",
    aboutSection: "ક્રોપડોક વિશે",
    cropDocVersion: "ક્રોપડોક આવૃત્તિ",
    viewHowItWorks: "ક્રોપડોક કેવી રીતે કાર્ય કરે છે",
    viewAboutCropDoc: "ક્રોપડોક પરિચય અને લક્ષ્ય",
  },

  hi: {
    // Navigation & Tabs
    tabHome: "होम",
    tabScan: "स्कैन",
    tabHistory: "इतिहास",
    tabTips: "फसल टिप्स",
    
    // Side Drawer
    drawerHome: "होम",
    drawerScan: "पत्ती स्कैन करें",
    drawerHistory: "स्कैन इतिहास",
    drawerSaved: "सहेजे गए रोग",
    drawerReports: "निदान रिपोर्ट्स",
    drawerTips: "फसल देखभाल टिप्स",
    drawerHowItWorks: "यह कैसे काम करता है",
    drawerSettings: "सेटिंग्स",
    drawerAbout: "क्रॉपडॉक के बारे में",
    drawerLanguage: "भाषा बदलें",
    drawerProfile: "मेरी प्रोफाइल",
    drawerLogout: "लॉग आउट",

    // Auth Translations
    authWelcomeTitle: "क्रॉपडॉक AI",
    authWelcomeSubtitle: "स्मार्ट फसल रोग निदान और कृषि सहायता।",
    login: "लॉग इन",
    signup: "खाता बनाएं",
    fullName: "पूरा नाम",
    emailAddress: "ईमेल पता",
    mobileNumber: "मोबाइल नंबर (वैकल्पिक)",
    password: "पासवर्ड",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    alreadyHaveAccount: "क्या पहले से एक खाता है?",
    dontHaveAccount: "खाता नहीं है?",
    profile: "मेरी प्रोफाइल",
    editProfile: "प्रोफाइल संपादित करें",
    saveChanges: "बदलाव सहेजें",
    logout: "लॉग आउट",
    logoutConfirm: "क्या आप वाकई क्रॉपडॉक से लॉग आउट करना चाहते हैं?",
    
    // Home Screen
    welcome: "स्वागत है",
    keepCropsHealthy: "अपनी फसल को स्वस्थ रखें",
    heroTitle: "आपकी फसलों को बेहतर देखभाल की जरूरत है।",
    heroSubtitle: "फसलों के रोगों का जल्दी पता लगाएं और उपचार मार्गदर्शन पाएं।",
    scanYourCrop: "अपनी फसल स्कैन करें",
    heroDesc: "सिर्फ एक फोटो से फसल के रोगों की पहचान करें और सही उपचार सलाह पाएं।",
    scanLeafNow: "पत्ती स्कैन करें",
    newScan: "नया स्कैन",
    takePhotoGallery: "फोटो लें / गैलरी से चुनें",
    pastScans: "पुराने स्कैन",
    viewDiagnosisLog: "निदान इतिहास देखें",
    recentScan: "हाल का स्कैन",
    whatCropDocCanDo: "क्रॉपडॉक क्या कर सकता है",
    detectDisease: "रोग की पहचान",
    detectDiseaseDesc: "पत्ती की तस्वीर से फसल के सामान्य रोगों को पहचानें।",
    treatmentAdvice: "उपचार सलाह",
    treatmentAdviceDesc: "सुरक्षित जैविक व अनुशंसित उपचार प्राप्त करें।",
    preventionTips: "रोकथाम के टिप्स",
    preventionTipsDesc: "पौधों की दूरी, पानी और मिट्टी की देखभाल के नियम जानें।",
    howItWorks: "यह कैसे काम करता है",
    step1Title: "पत्ती स्कैन करें",
    step1Desc: "प्रभावित पत्ती की स्पष्ट फोटो लें या गैलरी से चुनें।",
    step2Title: "तुरंत विश्लेषण",
    step2Desc: "क्रॉपडॉक पत्ती के लक्षणों का विश्लेषण करता है।",
    step3Title: "उपाय देखें",
    step3Desc: "फसल बचाने के लिए दिए गए चरणों का पालन करें।",
    quickActions: "त्वरित कार्य",
    farmManagement: "आवश्यक कृषि प्रबंधन",
    scanCropDesc: "पत्ती रोग का निदान करें",
    diagnosisHistory: "निदान इतिहास",
    diseaseLibrary: "रोग पुस्तकालय",
    savedReports: "सहेजे गए रिपोर्ट",
    supportedCrops: "समर्थित फसलें",
    tapCropToScan: "स्कैन करने के लिए फसल चुनें",
    dailyCropCare: "दैनिक फसल देखभाल",
    exploreMore: "और देखें ➔",
    recentDiagnosis: "हालिया निदान",
    allRecords: "सभी रिकॉर्ड ➔",
    takeFirstScan: "पहला स्कैन लें",
    farmerAdvisory: "किसान सलाह",
    seasonalGuide: "मौसमी गाइड",
    
    // Scan Screen
    scanTitle: "क्रॉपडॉक - पत्ती स्कैन करें",
    scanDescription: "AI की मदद से फसल और उसके संभावित रोगों की पहचान के लिए पत्ती की फोटो लें या चुनें।",
    takePhotoBtn: "कैमरे से फोटो लें",
    chooseGalleryBtn: "गैलरी से चुनें",
    removeImageBtn: "फोटो हटाएं",
    selectCropOptional: "फसल चुनें (वैकल्पिक)",
    selectCropHint: "आप संकेत के रूप में फसल चुन सकते हैं, या खाली छोड़ें ताकि AI स्वचालित पहचान कर सके।",
    enterCropName: "फसल का नाम लिखें",
    analyzingLeaf: "पत्ती का विश्लेषण हो रहा है...",
    analyzeLeafBtn: "फसल पत्ता जांचें",
    capturePhotoBtn: "फोटो खींचें",
    cancelBtn: "रद्द करें",
    cameraPermissionNeeded: "कैमरा अनुमति आवश्यक है",
    cameraPermissionDesc: "पत्ती की स्पष्ट फोटो द्वारा रोग पहचान के लिए क्रॉपडॉक को कैमरा अनुमति दें।",
    grantPermissionBtn: "अनुमति दें",
    openSettingsBtn: "सेटिंग्स खोलें",
    zoomLabel: "ज़ूम",
    positionLeafGuide: "प्रभावित पत्ते को फ्रेम के अंदर स्पष्ट रूप से रखें।",
    autoDetectCrop: "स्वचालित पहचान",
    otherCrop: "अन्य फसल",
    takePhoto: "फोटो लें",
    fromGallery: "गैलरी से",
    retake: "पुनः लें",
    remove: "हटाएं",
    
    // History Screen
    historyTitle: "स्कैन इतिहास",
    clearBtn: "साफ़ करें",
    totalScans: "कुल स्कैन",
    noScansYet: "अभी तक कोई स्कैन नहीं",
    noScansDesc: "आपके द्वारा जांची गई फसलों का इतिहास यहाँ दिखाई देगा।",
    startFirstScanBtn: "📷 पहला स्कैन शुरू करें",
    startNewScanBtn: "📷 नया स्कैन शुरू करें",
    clearHistoryTitle: "इतिहास हटाएं",
    clearHistoryMsg: "क्या आप वाकई पूरा स्कैन इतिहास हटाना चाहते हैं? इसे वापस नहीं लाया जा सकेगा।",
    clearAllBtn: "सभी हटाएं",
    confidenceLabel: "सटीकता दर",
    
    // Saved Diseases Screen
    savedDiseasesTitle: "रोग पुस्तकालय और पसंदीदा",
    savedDiseasesCount: "सहेजे गए पसंदीदा रोग",
    noSavedDiseases: "कोई रोग सहेजा नहीं गया",
    noSavedDiseasesDesc: "अपने स्कैन परिणामों से रोगों को यहाँ संदर्भ के लिए सहेजें।",
    scanCropLeafBtn: "📷 फसल पत्ती स्कैन करें",
    removeFavoriteTitle: "हटाएं",
    removeFavoriteMsg: "क्या इस रोग को सहेजी गई सूची से हटाना चाहते हैं?",
    removeBtn: "✕ हटाएं",
    keySymptoms: "मुख्य लक्षण:",
    viewDiseaseInfo: "उपचार प्रोटोकॉल देखें ➔",
    
    // Diagnosis Reports Screen
    reportsTitle: "निदान रिपोर्ट्स",
    reportsCount: "तैयार PDF रिपोर्ट्स",
    noReportsYet: "अभी कोई रिपोर्ट नहीं",
    noReportsDesc: "जब आप स्कैन परिणामों से PDF रिपोर्ट डाउनलोड करेंगे, वे यहाँ दिखाई देंगी।",
    openSharePdfBtn: "📄 PDF खोलें और साझा करें",
    openingReport: "रिपोर्ट खुल रही है...",
    deleteReportTitle: "रिपोर्ट हटाएं",
    deleteReportMsg: "क्या इस निदान रिपोर्ट को हटाना चाहते हैं?",
    deleteBtn: "✕ हटाएं",
    
    // Result Screen
    diagnosisResultTitle: "निदान परिणाम",
    analysisResultTitle: "विश्लेषण परिणाम",
    scannedLeafBadge: "📸 जांची गई पत्ती",
    notCropLeafBadge: "⚠️ फसल की पत्ती नहीं है",
    nonAgriBadge: "🌿 गैर-कृषि पौधा",
    unableToAnalyze: "विश्लेषण में असमर्थ",
    tipsForScan: "💡 सफल स्कैन के लिए सुझाव",
    tryAgainBtn: "🔄 पुनः प्रयास करें",
    backToHomeBtn: "🏠 होम पर जाएं",
    nonAgriPlant: "गैर-कृषि पौधा",
    scanAgriLeafBtn: "🔄 कृषि पत्ती स्कैन करें",
    confidenceAiEstimate: "AI अनुमानित सटीकता",
    confidenceNotAvailable: "सटीकता स्कोर उपलब्ध नहीं",
    lowConfidenceWarning: "⚠️ कम सटीकता। साफ़ फोटो लेना और कृषि विशेषज्ञ से सलाह लेना उचित होगा।",
    saveToFavorites: "☆ पसंदीदा में सहेजें",
    savedInFavorites: "★ पसंदीदा में सहेजा गया",
    addToFavorites: "☆ पसंदीदा में जोड़ें",
    plantHealthStatus: "🌱 फसल स्वास्थ्य स्थिति",
    visualObservations: "🌿 देखे गए लक्षण",
    visibleSymptoms: "🔍 visible symptoms",
    possibleCauses: "🦠 Possible Causes",
    favourableConditions: "🌦️ Favourable Conditions",
    preventionMethods: "🛡️ Prevention & Cultural Methods",
    safeManagementAdvice: "🌿 Safe Management Advice",
    aboutThisDisease: "📖 About This Disease",
    treatmentManagement: "🌿 Treatment & Management",
    preventionTipsSection: "🛡️ Prevention Tips",
    remediesTreatment: "उपचार एवं प्रबंधन",
    symptomsObserved: "देखे गए लक्षण",
    preventiveMeasures: "रोकथाम के उपाय",
    causesWeather: "कारण और मौसम",
    tabAll: "📋 संपूर्ण विवरण",
    tabRemedies: "💊 उपचार एवं दवा",
    tabSymptoms: "🔍 लक्षण",
    tabPrevention: "🛡️ रोकथाम",
    tabCauses: "🌦️ कारण",
    confidenceEstimate: "AI सटीकता अनुमान",
    verifiedDatabase: "🛡️ सत्यापित डेटाबेस",
    aiDiagnosis: "🤖 AI निदान",
    healthyLeaf: "स्वस्थ पत्ता",
    diseaseDetected: "रोग पाया गया",
    downloadPdfReport: "PDF रिपोर्ट डाउनलोड करें",
    shareOnWhatsapp: "💬 WhatsApp पर साझा करें",
    shareDiagnosis: "↗ निदान साझा करें",
    scanAnotherLeaf: "दूसरा पत्ता स्कैन करें",
    disclaimerText: "AI दृश्य अनुमान। खेत सत्यापन के लिए कृषि विज्ञान केंद्र से संपर्क करें।",

    // Crop Tips Screen
    cropTipsTitle: "फसल देखभाल गाइड",
    farmingBestPractices: "कृषि विज्ञान ज्ञान केंद्र",
    dailyCropCareAdvisory: "दैनिक फसल देखभाल सलाह",
    tipIndicator: "सुझाव",
    of: "का",
    nextTip: "अगला सुझाव",
    scanForDiagnosis: "रोग जांच के लिए पत्ती स्कैन करें",

    // Crop Care Tips: Rice
    tipRiceTitle: "धान में झुलसा और भूरा धब्बा रोग नियंत्रण",
    tipRiceText: "अत्यधिक यूरिया का उपयोग न करें। खेत में उचित जल निकासी रखें और फसल चक्र अपनाएं।",

    // Crop Care Tips: Wheat
    tipWheatTitle: "गेहूं में गेरुई (रस्ट) रोग से बचाव",
    tipWheatText: "सर्दियों में पत्तियों के नीचे पीले या भूरे पाउडर जैसे धब्बों की नियमित जांच करें। हवा का आवागमन बनाए रखें।",

    // Crop Care Tips: Cotton
    tipCottonTitle: "कपास में पत्ती मरोड़ और कीट नियंत्रण",
    tipCottonText: "सफेद मक्खी और माहू जैसे रस चूसक कीटों पर समय रहते नियंत्रण रखें। पीले चिपचिपे ट्रैप का उपयोग करें।",

    // Crop Care Tips: Tomato
    tipTomatoTitle: "टमाटर में अगेती झुलसा से बचाव",
    tipTomatoText: "पत्तियों के ऊपर पानी न डालें, बल्कि सीधे जड़ों के पास सिंचाई करें। सूखी घास से मल्चिंग करें।",

    // Crop Care Tips: Potato
    tipPotatoTitle: "आलू में पछेती झुलसा से सुरक्षा",
    tipPotatoText: "आलू की मेड़ों पर मिट्टी ऊंची चढ़ाएं ताकि बारिश के पानी से कंदों तक फफूंद न पहुंचे।",

    // Crop Care Tips: Chilli
    tipChilliTitle: "मिर्च में पत्ती मुड़ने से बचाव",
    tipChilliText: "पौधों के बीच पर्याप्त दूरी रखें और थ्रिप्स तथा माइट्स के नियंत्रण के लिए जैविक नीम तेल का छिड़काव करें।",

    // Settings
    settingsTitle: "सेटिंग्स",
    languageSettings: "भाषा एवं क्षेत्र",
    displayLanguage: "भाषा",
    selectLanguage: "पसंदीदा भाषा चुनें",
    accountSection: "खाता एवं प्रोफाइल",
    alertsNotifications: "सूचनाएं एवं चेतावनियां",
    seasonalAlertsTitle: "मौसमी रोग चेतावनी",
    seasonalAlertsDesc: "जब मौसम फंगस का जोखिम बढ़ाता है तो सचेत करें",
    soundVibrateTitle: "ध्वनि एवं कंपन",
    soundVibrateDesc: "स्कैन पूर्ण होने पर हैप्टिक कंपन",
    appearanceTheme: "डेटा एवं कैश",
    offlineCacheTitle: "ऑफ़लाइन निदान कैश",
    offlineCacheDesc: "प्रमुख फसल रोग मॉडल बिना इंटरनेट उपलब्ध रखें",
    dataStorage: "डेटा एवं स्टोरेज",
    clearCacheTitle: "ऐप कैश साफ़ करें",
    clearCacheDesc: "अस्थायी फोटो व स्टोरेज खाली करें",
    serverConnection: "सर्वर एवं नेटवर्क स्थिति",
    checkServerBtn: "सर्वर कनेक्शन जांचें",
    aboutSection: "क्रॉपडॉक के बारे में",
    cropDocVersion: "क्रॉपडॉक संस्करण",
    viewHowItWorks: "यह कैसे काम करता है",
    viewAboutCropDoc: "क्रॉपडॉक मिशन और परिचय",
  },
};

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: async () => {},
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then((saved) => {
      if (saved === "en" || saved === "gu" || saved === "hi") {
        setLanguageState(saved);
      }
    });
  }, []);

  const setLanguage = async (newLang: LanguageCode) => {
    setLanguageState(newLang);
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    } catch (e) {
      console.log("Error persisting language:", e);
    }
  };

  const t = (key: string): string => {
    const dict = translations[language] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
