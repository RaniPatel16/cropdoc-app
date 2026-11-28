# CropDoc Architecture & Navigation

CropDoc is designed as an offline-first, mobile and web application built with **React Native**, **Expo Router**, **Node.js/Express**, and **MongoDB Atlas**.

---

## Navigation Graph

```mermaid
flowchart TD
    Index(["index (Auth Gate)"])
    
    Index -->|Authenticated| Tabs["(tabs) Layout"]
    Index -->|Unauthenticated| Welcome["welcome"]
    
    Welcome --> Login["login"]
    Welcome --> Signup["signup"]
    Login --> Tabs
    Signup --> Tabs
    
    subgraph CoreTabs["Main App Tabs"]
        Tabs --> Home["(tabs)/home (Dashboard)"]
        Tabs --> Scan["(tabs)/scan (Camera / Gallery)"]
        Tabs --> History["(tabs)/history (Scan Logs)"]
        Tabs --> Tips["(tabs)/tips (Crop Care)"]
    end
    
    Home --> Drawer["Slide-In Drawer"]
    Drawer --> Profile["profile (User Info & Logout)"]
    Drawer --> Saved["saved-diseases (Bookmarks)"]
    Drawer --> Reports["reports (PDF Archive)"]
    Drawer --> Settings["settings (Config & Network)"]
    Drawer --> HowItWorks["how-it-works (Guide)"]
    Drawer --> About["about (CropDoc Mission)"]
    
    Scan --> Result["result (Diagnosis & Recommendations)"]
    Result --> Saved
    Result --> Reports
    Result --> History
```

---

## Architectural Layers

1. **Presentation Layer**:
   - Expo Router file-based declarative routing (`src/app`).
   - Context Providers: `AuthProvider` (JWT state & token storage) and `LanguageProvider` (i18n engine for English, Gujarati, Hindi).
2. **Service & Storage Layer**:
   - `authService`: Network communications for login, signup, and profile.
   - `imageService`: Image preprocessing and multi-part upload.
   - `pdfReportService`: HTML template rendering, PDF generation, and native sharing.
   - `storageService`: User-scoped local storage keys (`@cropdoc_*_userId`) with background cloud synchronization.
3. **Backend API Gateway**:
   - Express server handling multipart image uploads, JWT verification, and data CRUD.
4. **AI & Database Engine**:
   - Google Gemini Multimodal Vision API.
   - MongoDB Atlas for verified crop pathology and user data isolation.
