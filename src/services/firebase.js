import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set, serverTimestamp } from "firebase/database";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const missingConfig = Object.entries(firebaseConfig).filter(([, value]) => !value);

if (missingConfig.length > 0) {
  console.warn(
    "Firebase no está configurado completamente. Revisa el archivo .env basado en .env.example.",
    missingConfig.map(([key]) => key)
  );
}

export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

export function listenParking(callback) {
  const parkingRef = ref(db, "parking");
  return onValue(parkingRef, (snapshot) => {
    callback(snapshot.val());
  });
}

export function updateManualSlot(slotId, occupied) {
  return set(ref(db, `parking/slots/${slotId}`), {
    occupied,
    mode: "manual-web",
    updatedAt: Date.now(),
  });
}

export function updateSystemStatus(status) {
  return set(ref(db, "parking/system"), {
    ...status,
    updatedAt: serverTimestamp(),
  });
}
