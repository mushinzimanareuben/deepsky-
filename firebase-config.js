/**
 * DeeplySky Music Academy — Firebase Configuration
 * Version 5.1.0
 *
 * ════════════════════════════════════════════════════
 * SETUP INSTRUCTIONS (One-Time, ~5 Minutes)
 * ════════════════════════════════════════════════════
 *
 * STEP 1: Go to https://console.firebase.google.com
 * STEP 2: Click "Add project" → Name it "deeplysky-academy"
 * STEP 3: Inside the project, click the </> Web icon to add a Web App
 * STEP 4: Copy the firebaseConfig object they show you
 * STEP 5: Paste those values below (replace each PASTE_YOUR_... placeholder)
 * STEP 6: Go to Build > Firestore Database → click "Create database"
 *         Choose "Start in TEST mode" for development
 * STEP 7: Refresh the page — data will now sync to the real Firebase cloud!
 *
 * ════════════════════════════════════════════════════
 * FIRESTORE SECURITY RULES (For Production Later)
 * ════════════════════════════════════════════════════
 *
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     match /{document=**} {
 *       allow read, write: if true;  // ← Change this for production auth
 *     }
 *   }
 * }
 */

const FIREBASE_CONFIG = {
  apiKey:            "PASTE_YOUR_API_KEY",
  authDomain:        "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "PASTE_YOUR_PROJECT_ID",
  storageBucket:     "PASTE_YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_YOUR_SENDER_ID",
  appId:             "PASTE_YOUR_APP_ID"
};

// Auto-detect if credentials are real or placeholders
const FIREBASE_CONFIGURED = !Object.values(FIREBASE_CONFIG).some(v => v.includes('PASTE_YOUR'));

if (!FIREBASE_CONFIGURED) {
  console.warn(
    '%c[DeeplySky] Firebase not configured — running on IndexedDB (local only).\n' +
    'Open js/firebase-config.js and follow the SETUP INSTRUCTIONS.',
    'color: #FFCC00; font-weight: bold; background: #111;'
  );
}
