// Connexion Firebase partagée par les scripts de démo (création et suppression)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_ROOT = join(HERE, "..", "..");

// Comptes et documents créés (ignoré par git : contient le mot de passe des comptes fictifs)
export const MANIFEST_PATH = join(HERE, ".demo-accounts.json");

// Les clés Firebase sont lues dans le même .env que l'app
function loadEnv() {
  const env = {};
  for (const line of readFileSync(join(APP_ROOT, ".env"), "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (match) env[match[1]] = match[2];
  }
  return env;
}

export function initFirebase() {
  const env = loadEnv();
  const app = initializeApp({
    apiKey: env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.EXPO_PUBLIC_FIREBASE_APP_ID,
  });
  return { auth: getAuth(app), db: getFirestore(app) };
}
