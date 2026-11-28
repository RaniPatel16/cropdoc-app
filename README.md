# CropDoc 🌱 – Smart Agricultural Disease Diagnosis & Farm Management

CropDoc is an AI-powered smart agriculture mobile and web application designed to help farmers, agricultural students, and researchers diagnose plant leaf diseases in real time. By capturing or uploading a leaf photo, users receive immediate, scientifically-backed disease identification, confidence ratings, organic remedies, and chemical treatment guidelines powered by **Google Gemini AI** and backed by **MongoDB Atlas**.

---

## 📱 Download Android APK

You can directly download and install the standalone Android application on your smartphone:

[![Download APK](https://img.shields.io/badge/Download-CropDoc%20APK%20(v1.0.0)-2E7D32?style=for-the-badge&logo=android&logoColor=white)](https://expo.dev/artifacts/eas/lc8fPyCZ42K925aKO5M6mLyykLTQuOznSN5GO4cBSNU.apk)

* 📥 **Direct APK Download**: [CropDoc-v1.0.0.apk](https://expo.dev/artifacts/eas/lc8fPyCZ42K925aKO5M6mLyykLTQuOznSN5GO4cBSNU.apk)
* 📊 **EAS Build Details**: [Build #e1ebe732-d112-4b8f-aafa-65ef013495ec](https://expo.dev/accounts/zeel13/projects/CropDoc/builds/e1ebe732-d112-4b8f-aafa-65ef013495ec)
* 🚀 **Format**: Standalone Release APK (No Expo Go app required)
* 🌐 **Pre-configured Backend**: Connected out-of-the-box to cloud backend (`https://cropdoc-app.vercel.app`) with automatic failover support.

### 📲 Quick Installation Guide:
1. Tap the **[Direct APK Download Link](https://expo.dev/artifacts/eas/lc8fPyCZ42K925aKO5M6mLyykLTQuOznSN5GO4cBSNU.apk)** on your Android phone.
2. Once the download completes, open the notification or find the file in your **Downloads** folder.
3. If prompted by Android, tap **Settings** and enable **"Allow from this source"**.
4. Tap **Install** (or tap **"Install anyway"** if Google Play Protect prompts).
5. Launch **CropDoc** and start diagnosing plant diseases!

---

## 📸 Complete System Workflow Diagram

The flowchart below demonstrates the exact end-to-end user journey and decision-making logic from app launch to AI diagnosis, treatment advice, and PDF report generation.

```mermaid
flowchart TD
    %% Global Styling
    classDef startNode fill:#1B4D3E,stroke:#0B2B20,stroke-width:2px,color:#fff;
    classDef processNode fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#1B5E20;
    classDef decisionNode fill:#FFF8E1,stroke:#F57F17,stroke-width:2px,color:#E65100;
    classDef aiNode fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#0D47A1;
    classDef outputNode fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,color:#4A148C;

    %% 1. Application Launch & Guard
    Start(["🚀 App Launch"]):::startNode --> RootLayout["1. src/app/_layout.tsx\nLoad Fonts & Initialize Auth/Language Providers"]:::processNode
    RootLayout --> SplashGate["2. src/app/index.tsx\nAnimated Splash Logo & Auth Check"]:::processNode
    
    SplashGate --> CheckAuth{"User Authenticated\nin AsyncStorage?"}:::decisionNode

    %% 2. Authentication Branch
    CheckAuth -- No --> Welcome["src/app/welcome.tsx\nFarmer Onboarding Screen"]:::processNode
    Welcome --> AuthChoice{"Has Existing\nAccount?"}:::decisionNode
    AuthChoice -- No --> Signup["src/app/signup.tsx\nName, Email, Password, Mobile"]:::processNode
    AuthChoice -- Yes --> Login["src/app/login.tsx\nEmail & Password"]:::processNode
    
    Signup --> APISignup["POST /api/auth/signup\nHash Password via bcryptjs"]:::processNode
    Login --> APILogin["POST /api/auth/login\nVerify Credentials"]:::processNode
    
    APISignup --> IssueJWT["Issue Signed JWT Bearer Token\nSave in AsyncStorage"]:::processNode
    APILogin --> IssueJWT
    IssueJWT --> Dashboard
    
    CheckAuth -- Yes --> Dashboard["3. src/app/(tabs)/home.tsx\nFarmer Dashboard & Weather Alerts"]:::processNode

    %% 3. Scan & Camera Capture
    Dashboard --> TapScan["Tap 'Scan Leaf' Button"]:::processNode
    TapScan --> ScanTab["4. src/app/(tabs)/scan.tsx\nInteractive Camera Viewfinder"]:::processNode
    
    ScanTab --> SourceChoice{"Select Photo\nSource"}:::decisionNode
    SourceChoice -- Live Camera --> CameraSnap["Capture via expo-camera\nwith Frame Guide"]:::processNode
    SourceChoice -- Gallery --> GalleryPick["Select from Gallery\nvia expo-image-picker"]:::processNode
    
    CameraSnap --> ImageReady["Leaf Image Selected"]:::processNode
    GalleryPick --> ImageReady
    
    ImageReady --> Compress["src/services/imageService.ts\nCompress to 82% JPEG (Max 1200px)"]:::processNode
    Compress --> UploadAPI["POST /api/diagnose\nMultipart FormData Buffer via Multer"]:::processNode

    %% 4. Backend & AI Analysis Pipeline
    UploadAPI --> BackendServer["5. backend/server.js\nExpress API Gateway"]:::processNode
    BackendServer --> GeminiCall["6. controllers/diagnosisController.js\nSend Image & Strict Prompt to Google Gemini 2.5"]:::aiNode
    
    GeminiCall --> LeafCheck{"Is image a\nvalid plant leaf?"}:::decisionNode
    
    LeafCheck -- No --> RejectNonLeaf["Return 'not_a_leaf'\nConfidence: 0%"]:::outputNode
    RejectNonLeaf --> ShowError["Display Retake Leaf Photo Guidance"]:::outputNode
    ShowError --> ScanTab

    LeafCheck -- Yes --> DiseaseCheck{"Is the leaf\ndiseased or healthy?"}:::decisionNode
    
    DiseaseCheck -- Healthy --> ReturnHealthy["Return Status: 'healthy_plant'\n100% Health Score & Care Tips"]:::outputNode
    
    DiseaseCheck -- Diseased --> ExtractDiagnosis["Extract:\n- Crop & Disease Name\n- Severity & Confidence %\n- Observed Symptoms\n- Organic Remedies\n- Chemical Treatments & Safety"]:::aiNode
    
    ExtractDiagnosis --> MongoEnrich["Query MongoDB Atlas\nAttach Curated Agronomic Data"]:::processNode
    MongoEnrich --> ReturnJSON["Send Unified Diagnosis JSON Response"]:::outputNode
    ReturnHealthy --> ReturnJSON

    %% 5. Diagnosis Result & Actions
    ReturnJSON --> ResultScreen["7. src/app/result.tsx\nInteractive Medical Card & Category Tabs"]:::processNode
    
    ResultScreen --> UserActions{"User Action\non Report"}:::decisionNode
    
    UserActions -- "View Filter Tabs" --> CategoryView["Filter by:\n- 📋 Full Report\n- 💊 Remedies & Treatment\n- 🔍 Symptoms\n- 🛡️ Prevention\n- 🌦️ Causes"]:::processNode
    
    UserActions -- "Save to History" --> LocalHistory["src/services/storageService.ts\nSave in Offline AsyncStorage & Sync to MongoDB"]:::processNode
    
    UserActions -- "Bookmark" --> FavDiseases["Save to Favorite Diseases\nsrc/app/saved-diseases.tsx"]:::processNode
    
    UserActions -- "Download / Share" --> GenPDF["src/services/pdfReportService.ts\nRender HTML to PDF & Open WhatsApp/Share Sheet"]:::processNode
```

---

## 🧭 File Navigation Map (Which File to Look at First)

If you are reviewing, grading, or presenting the codebase, follow this sequential file order:

| Step | File Path | Role in the Application | What It Does |
| :---: | :--- | :--- | :--- |
| **1** | [src/app/_layout.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/_layout.tsx) | **Root Shell** | Initializes `AuthProvider`, `LanguageProvider`, typography fonts, and screen slide animations. |
| **2** | [src/app/index.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/index.tsx) | **App Gatekeeper** | Shows the official animated CropDoc splash logo while checking if the user is logged in or a first-time visitor. |
| **3** | [src/app/welcome.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/welcome.tsx) | **Onboarding Screen** | Welcomes new farmers, introduces smart diagnosis features, and directs them to Login or Signup. |
| **4** | [src/app/login.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/login.tsx) | **Authentication** | Validates email & password, calls `POST /api/auth/login`, and saves the JWT token securely. |
| **5** | [src/app/(tabs)/home.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/(tabs)/home.tsx) | **Main Dashboard** | Displays seasonal crop health advisories, fast-scan action buttons, and slide-out navigation drawer. |
| **6** | [src/app/(tabs)/scan.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/(tabs)/scan.tsx) | **Camera & Scanner** | Uses `expo-camera` and `expo-image-picker` to capture or select leaf photos and trigger diagnosis. |
| **7** | [backend/server.js](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/backend/server.js) | **Backend Gateway** | Configures Express server, MongoDB Atlas connection, CORS headers, and routes. |
| **8** | [backend/controllers/diagnosisController.js](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/backend/controllers/diagnosisController.js) | **AI Diagnostic Engine** | Interfaces with **Google Gemini 2.5 Flash**, passes the leaf image, and parses structured diagnosis JSON. |
| **9** | [src/app/result.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/app/result.tsx) | **Diagnosis Result** | Displays disease severity, confidence meter, filter pills, remedies, symptoms, and PDF export. |
| **10** | [src/services/pdfReportService.ts](file:///c:/Users/ASUS/OneDrive/Desktop/cropdoc%20app/cropdoc-app/CropDoc/src/services/pdfReportService.ts) | **Report Generator** | Converts diagnosis data into an official printable PDF report and opens native OS sharing (WhatsApp, Print, Email). |

---

## 💡 About CropDoc

### The Agricultural Problem
Crop diseases cause up to **40% of global agricultural yield losses** each year. Smallholder farmers often lack immediate access to plant pathologists, leading to delayed treatment, improper pesticide over-application, crop loss, and soil damage.

### The CropDoc Solution
CropDoc puts an agricultural doctor in every farmer's pocket:
* 🔍 **Instant Plant Diagnosis**: Identifies over 50+ common plant diseases across Tomato, Potato, Rice, Wheat, Cotton, Chilli, and more within seconds.
* 🌿 **Holistic Treatment Plans**: Provides both **Organic (Eco-friendly)** solutions (e.g., Neem oil spray, crop rotation) and **Chemical Fungicides** with dosage and safety warnings.
* 🌐 **Farmer-First Accessibility**: Supports **English**, **Hindi (हिन्दी)**, and **Gujarati (ગુજરાતી)** so regional growers can understand technical disease data easily.
* 📶 **Offline Resilience**: Scan logs and treatment cards are cached locally on device storage using `@react-native-async-storage/async-storage`.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Mobile Frontend** | React Native (Expo v58) | Cross-platform native mobile app for Android, iOS, and Web |
| **Navigation** | Expo Router | Modern, file-based routing system (`src/app/`) |
| **Camera & Imaging** | `expo-camera`, `expo-image-manipulator` | Hardware camera viewfinder & client-side JPEG compression |
| **Document Export** | `expo-print`, `expo-sharing` | Native HTML-to-PDF rendering and WhatsApp/Email share drawer |
| **Local Storage** | `@react-native-async-storage` | Offline-first JWT session and scan history caching |
| **Backend API** | Node.js & Express.js | Scalable REST API gateway |
| **Artificial Intelligence** | Google Gemini 2.5 Flash (`@google/genai`) | Multimodal computer vision model for plant pathology |
| **Database** | MongoDB Atlas (Mongoose v9) | Cloud database for user accounts, scan logs, and verified diseases |
| **Security** | `bcryptjs` & `jsonwebtoken` (JWT) | Salted password hashing (10 rounds) and stateless token authorization |

---

## 📡 REST API Reference

### 1. Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Protection | Description |
|---|---|---|---|
| `POST` | `/api/auth/signup` | Public | Register new farmer account (Name, Email, Password, Mobile) |
| `POST` | `/api/auth/login` | Public | Authenticate credentials & receive signed JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Fetch current authenticated user's profile |
| `PUT` | `/api/auth/profile` | Bearer JWT | Update full name and mobile number |

### 2. Diagnosis & Disease Endpoints
| Method | Endpoint | Protection | Description |
|---|---|---|---|
| `POST` | `/api/diagnose` | Public | Upload leaf image (`multipart/form-data`) for Gemini AI analysis |
| `GET` | `/api/diseases/:crop/:disease` | Public | Retrieve verified agronomic disease information |
| `GET` | `/` | Public | Server health check and MongoDB connection status |

### 3. User Data Isolation Endpoints (`/api/user`)
| Method | Endpoint | Protection | Description |
|---|---|---|---|
| `GET` | `/api/user/history` | Bearer JWT | Get all past scan logs for the logged-in user |
| `POST` | `/api/user/history` | Bearer JWT | Save a scan log record scoped to the user |
| `DELETE` | `/api/user/history/:id` | Bearer JWT | Delete a specific scan record |
| `DELETE` | `/api/user/history` | Bearer JWT | Clear all scan logs for the user |
| `GET` | `/api/user/saved-diseases` | Bearer JWT | Retrieve user's bookmarked diseases |
| `POST` | `/api/user/saved-diseases` | Bearer JWT | Save a disease bookmark |
| `DELETE` | `/api/user/saved-diseases/:id` | Bearer JWT | Remove a disease bookmark |
| `GET` | `/api/user/reports` | Bearer JWT | Retrieve user's saved PDF field reports |
| `POST` | `/api/user/reports` | Bearer JWT | Save a field report record |
| `DELETE` | `/api/user/reports/:id` | Bearer JWT | Delete a field report record |

---

## 🚀 Getting Started

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher)
* [npm](https://www.npmjs.com/)
* [Expo Go](https://expo.dev/go) on physical phone OR Android Studio emulator OR Web browser

### 2. Start the Backend Server
```bash
cd cropdoc-app/backend
npm install
npm start
```
The server will start on port `5000` and automatically connect to MongoDB Atlas.

### 3. Start the Mobile Frontend
```bash
cd cropdoc-app/CropDoc
npm install
npx expo start
```
* Press **w** to open in desktop Web Browser (`http://localhost:8081`).
* Press **a** to launch on Android Emulator.
* Scan the terminal QR code with **Expo Go** on an Android phone.

---

## 🔒 Security & Best Practices
* **No Plaintext Passwords**: All user passwords are encrypted using `bcryptjs` with 10 salt rounds before hitting the database.
* **Stateless JWT Tokens**: Client authentication is verified using HMAC SHA-256 tokens expiring in 30 days.
* **Multi-Tenant Scoping**: All scan history, favorite diseases, and PDF reports are strictly scoped to the active user's ID (`@cropdoc_*_userId`).
* **Input Sanitization**: Images are validated for leaf authenticity, and upload buffers are processed purely in-memory before being dispatched to Google Gemini.
