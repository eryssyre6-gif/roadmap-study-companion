// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase config can be stored in environment variables for security.
// Create an .env file at the project root with values like:
// VITE_FIREBASE_API_KEY=...
// VITE_FIREBASE_AUTH_DOMAIN=...
// VITE_FIREBASE_PROJECT_ID=...
// VITE_FIREBASE_STORAGE_BUCKET=...
// VITE_FIREBASE_MESSAGING_SENDER_ID=...
// VITE_FIREBASE_APP_ID=...
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCRAXTBKfzIjKyNW8xmb-SItTBMXTTQNKw",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "data-analyst-roadmap-app.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "data-analyst-roadmap-app",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "data-analyst-roadmap-app.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "855112145425",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:855112145425:web:110a4499b63e5faa346fb0",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);
export const firebaseApp = app;
