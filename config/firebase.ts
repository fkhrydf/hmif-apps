// File: config/firebase.ts

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase configuration
// TODO: Replace with your actual Firebase config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyB9yZat5OtLcUwy8-5zw4UXAtCR-JoRGyo",
  authDomain: "hmif-ummi-app.firebaseapp.com",
  projectId: "hmif-ummi-app",
  storageBucket: "hmif-ummi-app.firebasestorage.app",
  messagingSenderId: "1042457013728",
  appId: "1:1042457013728:web:998fb651ddee0de71fcf85",
  measurementId: "G-S9QLCLPPH0",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
