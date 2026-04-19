import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 1. Paste YOUR config object right here:
const firebaseConfig = {
  apiKey: "AIzaSy...", // <-- Your actual keys should be here
  authDomain: "smart-attendance-dd523.firebaseapp.com",
  projectId: "smart-attendance-dd523",
  storageBucket: "smart-attendance-dd523.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};

// 2. THIS IS THE MISSING MAGIC! These lines must be at the very bottom:
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);