import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? 'brak-konfiguracji',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'brak.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'brak-konfiguracji',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'brak.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '0',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '0:0:web:0',
};

export const isFirebaseConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);
export const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY ?? '';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
