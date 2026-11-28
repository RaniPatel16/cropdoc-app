# CropDoc - Project Architecture & Viva Explanation Guide

This guide is written in clear, simple terms so you can confidently explain the entire **CropDoc** project to your college professor, project guide, or examiner ("Sir").

---

## 1. High-Level Project Summary (What to Say When Asked "What is Your Project?")

> *"CropDoc is a smart mobile and web application designed for farmers and agronomists. It uses Computer Vision and AI to diagnose crop leaf diseases from a smartphone camera. When a farmer takes a picture of an infected leaf, the app identifies the disease, displays an AI confidence score, and provides actionable treatment protocols—including organic remedies (like neem oil), chemical fungicides with safe dosage instructions, and weather prevention tips. It also supports 3 languages (English, Hindi, and Gujarati) and works offline by saving scan history and generating downloadable PDF agronomy reports."*

---

## 2. Technology Stack (What Technologies Did You Use?)

| Layer | Technologies Used | Why You Chose It |
|---|---|---|
| **Frontend Framework** | **React Native** with **Expo (v54)** | Allows building cross-platform apps (Android, iOS, and Web) from a single TypeScript/JavaScript codebase. |
| **Routing / Navigation** | **Expo Router (File-based Routing)** | Modern declarative navigation based on the filesystem folder structure (like Next.js). |
| **Language** | **TypeScript** | Adds static type safety, reducing runtime errors and improving autocomplete. |
| **Backend Framework** | **Node.js** with **Express.js** | Fast, lightweight, asynchronous REST API server for user authentication and diagnosis processing. |
| **Database** | **MongoDB Atlas** (with **Mongoose**) | Scalable NoSQL cloud database to store user credentials, scan history, saved diseases, and crop pathology data. |
| **AI / Machine Learning** | **Google Gemini Multimodal Vision API** | State-of-the-art vision model that analyzes leaf images and returns structured diagnostic JSON. |
| **Local Storage** | **AsyncStorage** | Caches tokens, user preferences, and scan history offline on the device. |
| **PDF Generation** | **expo-print** & **expo-sharing** | Dynamically renders HTML agronomy report templates into downloadable PDF documents. |

---

## 3. Project Directory Structure (How the Code is Organized)

```text
cropdoc app/
├── cropdoc-app/
│   ├── CropDoc/                  # Frontend (React Native + Expo)
│   │   ├── src/
│   │   │   ├── app/              # Screens (Expo Router pages)
│   │   │   │   ├── (tabs)/       # Bottom Navigation Tabs
│   │   │   │   │   ├── home.tsx      # Main Dashboard
│   │   │   │   │   ├── scan.tsx      # Camera & Leaf Scanner
│   │   │   │   │   ├── history.tsx   # Past Scans
│   │   │   │   │   └── tips.tsx      # Daily Farming Tips
│   │   │   │   ├── index.tsx         # Splash & Auth Redirection Gate
│   │   │   │   ├── welcome.tsx       # Onboarding Screen
│   │   │   │   ├── login.tsx         # User Login
│   │   │   │   ├── signup.tsx        # User Registration
│   │   │   │   ├── result.tsx        # Diagnosis & Treatment Results
│   │   │   │   ├── profile.tsx       # Farmer Profile & Logout
│   │   │   │   ├── reports.tsx       # Saved PDF Reports
│   │   │   │   ├── saved-diseases.tsx # Bookmarked Diseases
│   │   │   │   └── settings.tsx      # Settings & Server Config
│   │   │   ├── constants/
│   │   │   │   ├── theme.ts          # Color Palette, Typography, Spacing
│   │   │   │   └── crops.ts          # List of Supported Crops & Emojis
│   │   │   ├── context/
│   │   │   │   ├── AuthContext.tsx   # User Auth State (JWT, User Profile)
│   │   │   │   └── LanguageContext.tsx # Multi-Language (EN, HI, GU)
│   │   │   ├── hooks/
│   │   │   │   └── useResponsive.ts  # Screen Width & Device Breakpoints
│   │   │   └── services/
│   │   │       ├── apiConfig.ts      # Backend Base URLs & LAN Discovery
│   │   │       ├── authService.ts    # Login/Signup HTTP Requests
│   │   │       ├── imageService.ts   # Multipart Image Upload to Backend
│   │   │       ├── storageService.ts # Local Storage + Backend Sync
│   │   │       └── pdfReportService.ts # PDF Report Generation & Sharing
│   └── backend/                  # Backend REST API (Node.js + Express)
│       ├── controllers/
│       │   ├── authController.js     # User Register, Login, JWT Issuing
│       │   ├── userDataController.js # History, Bookmarks, and Reports CRUD
│       │   └── diagnosisController.js# Gemini Vision AI Processing
│       ├── models/
│       │   ├── User.js               # User Schema with Bcrypt Password Hash
│       │   ├── UserScanHistory.js    # Scan Records Schema
│       │   ├── UserSavedDisease.js   # Bookmarked Diseases Schema
│       │   └── Disease.js            # Agronomy Disease Database Schema
│       ├── routes/
│       │   ├── authRoutes.js         # /api/auth Endpoints
│       │   └── userDataRoutes.js     # /api/user Endpoints
│       └── server.js                 # Express Entrypoint & MongoDB Connection
```

---

## 4. Step-by-Step Data Flows (Explaining How Features Work)

### A. How Authentication Works (Login / Signup)
1. **User Input:** Farmer types Name, Email, and Password on `signup.tsx` or `login.tsx`.
2. **Client Validation:** Form checks email regex and password length (minimum 8 characters).
3. **API Call:** Calls `authService.ts` -> sends `POST /api/auth/register` to Node.js backend.
4. **Backend Security:** `authController.js` hashes the password using **bcrypt** (salt rounds = 10) and saves the user in MongoDB.
5. **Token Generation:** A signed **JSON Web Token (JWT)** is created with an expiration time.
6. **Local Storage:** The frontend receives the JWT and stores it securely using `AsyncStorage`.
7. **Global State:** `AuthContext.tsx` sets `user` state, and Expo Router redirects to `/(tabs)/home`.

### B. How the Crop Scan & AI Diagnosis Works
1. **Photo Capture:** On `scan.tsx`, the user takes a photo using `CameraView` (from `expo-camera`) or chooses from gallery (`expo-image-picker`).
2. **Image Optimization:** `expo-image-manipulator` resizes the image (max width 1200px) and compresses it to 82% JPEG to save bandwidth and ensure fast upload.
3. **Upload:** `imageService.ts` sends a `multipart/form-data` POST request to `/api/diagnose`.
4. **AI Processing:** `server.js` passes the image buffer and crop context to Google Gemini Vision AI with a prompt enforcing structured JSON output.
5. **Database Verification:** Backend checks if the identified disease exists in the verified agronomy database (`Disease.js`) to attach standard treatments.
6. **Result Navigation:** App navigates to `result.tsx`, passing diagnosis details through route params.
7. **Offline Record:** The scan is stored in local storage and synced to the user's MongoDB history.

### C. How Multi-Language (Trilingual) Works
1. `LanguageContext.tsx` maintains a dictionary mapping translation keys (e.g. `downloadPdfReport`) to English, Gujarati, and Hindi strings.
2. The current language (`en`, `hi`, `gu`) is saved in `AsyncStorage`.
3. Every screen calls `const { t } = useLanguage();` and displays `{t("scanCrop")}`. When the user changes language in the header, all text updates instantly without reloading.

### D. How PDF Report Generation Works
1. In `result.tsx`, the user taps "Download Agronomy PDF Report".
2. `pdfReportService.ts` compiles an HTML string containing the crop name, disease pathology, confidence score, treatment steps, and safety warnings.
3. `expo-print` converts the HTML into a standard PDF file.
4. `expo-sharing` triggers the system share sheet, allowing the user to save it to their device or send it via WhatsApp.

---

## 5. Top 10 Questions Your Professor / "Sir" Might Ask & Your Answers

### Q1: "Why did you choose React Native instead of Flutter or native Android (Java/Kotlin)?"
**Your Answer:**  
*"React Native allows us to use standard JavaScript/TypeScript and React principles to create a single codebase that runs natively on Android, iOS, and Web. With Expo Router, we get file-based navigation, high performance with native UI components, and fast deployment across all devices."*

### Q2: "What is the difference between state and props in React?"
**Your Answer:**  
*"State (`useState`) is internal data managed within the component that can change over time (like form inputs or loading indicators). Props are read-only data passed from a parent component down to a child component to configure it."*

### Q3: "What React Hooks did you use in this project?"
**Your Answer:**  
- `useState`: For local component state (e.g. form fields, active tabs, modal visibility).
- `useEffect`: For lifecycle actions (e.g. fetching data when screen mounts, running entrance animations).
- `useRef`: For persisting values without re-rendering (e.g. `Animated.Value` for animations, camera reference).
- `useCallback`: Memoizing functions passed to child components to prevent unnecessary re-renders.
- `useContext`: Accessing global `AuthContext` and `LanguageContext` without prop drilling.
- `useRouter`: Navigating between screens using Expo Router (`router.push`, `router.replace`).

### Q4: "How does the backend store passwords securely?"
**Your Answer:**  
*"We never store plain text passwords in MongoDB. In `authController.js`, we use `bcrypt.hash()` with 10 salt rounds before saving. When logging in, `bcrypt.compare()` verifies the entered password against the stored hash."*

### Q5: "How does the app work if the user loses internet connection?"
**Your Answer:**  
*"We implemented offline caching using `AsyncStorage`. Scan history, bookmarked diseases, and generated PDF reports are saved on the device first (`storageService.ts`). When internet connection is available, the app silently syncs these records to MongoDB Atlas."*

### Q6: "Why do you use JWT (JSON Web Tokens)?"
**Your Answer:**  
*"JWT provides stateless authentication. After login, the backend issues a cryptographically signed token containing the user's ID. The app includes this token in the `Authorization: Bearer <token>` header for protected routes. The backend verifies the signature without needing server session state."*

### Q7: "What is the purpose of `useResponsive` hook?"
**Your Answer:**  
*"It detects the screen width using React Native's `Dimensions`. If the width is greater than 768px (tablets and web desktops), the app automatically switches from a single-column layout to a two-column desktop workstation layout (such as on `result.tsx`)."*

### Q8: "How does the camera work on Web vs Mobile?"
**Your Answer:**  
*"On mobile (Android & iOS), we use `expo-camera` (`CameraView`) for camera preview, flash, and zoom controls. On web browsers where native camera APIs differ, users can upload leaf images directly via the file picker, or pick images using `expo-image-picker`."*

### Q9: "What design system or color palette is used?"
**Your Answer:**  
*"We designed a natural agricultural leaf theme defined in `constants/theme.ts`. The primary colors are Forest Green (`#326B42`), Leaf Green (`#72AD7C`), Soft Mint (`#EDF6EE`), and Clean White (`#FFFFFF`). All components reference `Palette.*` for complete visual consistency."*

### Q10: "Can you show me where the API URL is configured?"
**Your Answer:**  
*"Yes, in `src/services/apiConfig.ts`. It dynamically detects the local network IP using `Constants.expoConfig?.hostUri` so the physical mobile phone can easily connect to the laptop's Node.js backend on port 5000 over WiFi without hardcoding IP addresses."*
