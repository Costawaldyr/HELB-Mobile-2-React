import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import { getFirestore } from "firebase/firestore";

type NativeAuth = typeof FirebaseAuth & {
  getReactNativePersistence: (
    storage: typeof ReactNativeAsyncStorage,
  ) => NonNullable<Parameters<typeof FirebaseAuth.initializeAuth>[1]>["persistence"];
};
const { getAuth, initializeAuth, getReactNativePersistence } = FirebaseAuth as NativeAuth;
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

function createAuth() {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(ReactNativeAsyncStorage) });
  } catch {
    // During Fast Refresh the instance can already exist.
    return getAuth(app);
  }
}

export const auth = createAuth();
export const db = getFirestore(app);
