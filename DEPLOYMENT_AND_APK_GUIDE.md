# TAX SAHAY — Deployment & Android APK Guide

**Project Title:** House Tax Collection Through Digital Media  
**Institution:** Acharya Institute of Technology, Dept. of ECE (2026–2027)  
**Course:** Community Project – Phase 1  
**Project Guide:** Dr. Jayalaxmi H  

---

## Step 1: Firebase Console Setup (Spark Free Tier)

1. Open [Firebase Console](https://console.firebase.google.com/) and select your project (`gen-lang-client-0026870863` when provisioned via AI Studio, or your own project ID).
2. **Cloud Firestore:** Verify Firestore is enabled (this app stores data in three separated collections: `before_surveys`, `after_surveys`, and `feedback`).
3. **Firebase Authentication (Email/Password ONLY):**
   - Go to **Authentication → Sign-in method**.
   - Enable **Email/Password** (leave Email link / passwordless sign-in disabled).
   - Do **not** add any public registration UI — this app intentionally has zero Sign-Up routes.
4. **Manually Create Your Single Administrator Account:**
   - Go to **Authentication → Users → Add user**.
   - Enter the authorized administrator email and a strong password.
   - *(Optional Defense-in-Depth)*: If you later enable additional Auth providers, uncomment Option A (`admins/{uid}`) or Option B (`token.admin == true`) inside `firestore.rules` and redeploy rules.
5. **Deploy Security Rules & Indexes:**
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```
6. **Optional Cloud Functions:**
   The core web app runs completely on the free Spark tier with zero Cloud Functions required. The decoupled reference blueprint in `backend/functions/` is only needed if upgrading to the Blaze plan for server-side aggregate counters.

---

## Step 2: Security Rules Verification Test

Before sharing broadly, verify in the **Firebase Console → Firestore → Rules Playground** (or using the REST API):

1. **Unauthenticated `GET` on `/before_surveys/test123`** → MUST return **`PERMISSION_DENIED`**.
2. **Unauthenticated `LIST` on `/after_surveys`** → MUST return **`PERMISSION_DENIED`**.
3. **Unauthenticated `CREATE` on `/before_surveys/validDoc1`** with valid schema, `surveyType: "before"`, `language: "kn"`, `submittedAt: request.time`, valid 6 answer keys, `awarenessScore: 60`, `appVersion: "1.0.0"` → MUST **succeed**.
4. **Unauthenticated `CREATE` with extra shadow field (`isAdmin: true`)** → MUST return **`PERMISSION_DENIED`**.
5. **Any client `UPDATE` or `DELETE`** (even as authenticated admin) → MUST return **`PERMISSION_DENIED`**.

---

## Step 3: Live Web Deployment

### Option A: Google AI Studio Share / Publish (Cloud Run)
Use the **Share / Publish** button inside AI Studio to publish the built app directly to an HTTPS Cloud Run URL.

### Option B: Firebase Hosting
```bash
npm install
npm run build
npx firebase-tools deploy --only hosting
```
`firebase.json` already configures `public: "dist"` and the SPA rewrite (`** -> /index.html`).

### Option C: Vercel
1. Connect this repository in Vercel.
2. Build command: `npm run build` · Output directory: `dist`.
3. Add all `VITE_FIREBASE_*` keys documented in `.env.example` under **Project Settings → Environment Variables**.

---

## Step 4: Finalize QR Code & Printable Awareness Posters

1. Open your **final deployed public HTTPS URL** and navigate to `/poster`.
2. Verify the amber localhost/preview warning disappears when using your live public URL.
3. Switch between **EN**, **हिंदी**, and **ಕನ್ನಡ** in the top navigation bar to generate and download:
   - High-resolution QR code (`1024 × 1024 px` PNG)
   - Print-ready 3:4 Awareness Poster (`1200 × 1600 px` PNG)
4. Scan each printed or downloaded QR code with a physical Android smartphone camera to verify it opens your live site directly.

---

## Step 5: Android APK Generation via Capacitor

Ensure Node.js 20+ and Android Studio (Android SDK API 26+) are installed locally:

```bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

- `capacitor.config.ts` is pre-configured with `appId: 'edu.acharya.taxsahay'`, `appName: 'TAX SAHAY'`, `webDir: 'dist'`, and `server.androidScheme: 'https'` so Firebase Auth and Firestore requests originate securely from HTTPS inside Android WebView.
- In Android Studio, select **Build → Build Bundle(s) / APK(s) → Build APK(s)** and install the resulting debug/release APK onto an Android API 26+ device or emulator to test offline warnings, trilingual rendering, survey submission, and external redirection to `https://bbmptax.karnataka.gov.in`.

---

## Updating Approved Synopsis Survey Questions

All survey option keys, validation limits, and awareness scoring weights live in `src/config/surveyConfig.ts`.  
To swap final approved question wording, update the matching strings inside:
- `src/translations/en.ts`
- `src/translations/hi.ts`
- `src/translations/kn.ts`

Keeping the option enum values unchanged preserves Firestore Security Rules compatibility and Admin Dashboard analytics automatically.
