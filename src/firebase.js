import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCxbEdzYS6IPXTMpPJrRmA5Onp7G1c2WPY",
  authDomain: "project-strike-ops-87af8.firebaseapp.com",
  projectId: "project-strike-ops-87af8",
  storageBucket: "project-strike-ops-87af8.firebasestorage.app",
  messagingSenderId: "154214104784",
  appId: "1:154214104784:web:ff293f8f18387e3d4a68d5",
  measurementId: "G-NGR9RPZSXR"
};
};

// Initialize the Firebase app and the services used by Project Strike.
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Analytics is optional and may be unavailable in some browsers or contexts.
export const analyticsReady = isSupported()
  .then((supported) => (supported ? getAnalytics(app) : null))
  .catch((error) => {
    console.info("Firebase Analytics is unavailable in this browser:", error);
    return null;
  });
