// Noms des collections Firestore : définis une seule fois pour éviter les fautes de frappe
export const RECOMMENDATIONS_COLLECTION = "recommendations";
export const NOTIFICATIONS_COLLECTION = "notifications";
export const NETWORK_PRESENCE_COLLECTION = "networkPresence";
// Membres "permanents" d'un réseau (contrairement à la présence, jamais effacés) : sert aux notifications
export const NETWORK_MEMBERS_COLLECTION = "networkMembers";
export const NETWORKS_COLLECTION = "networks";
// Jeton push Expo de chaque utilisateur (pour les notifications quand l'app est fermée)
export const PUSH_TOKENS_COLLECTION = "pushTokens";
export const RESTAURANTS_COLLECTION = "restaurants";

// Temps max d'attente d'une écriture avant d'afficher une erreur (ex. Wi-Fi sans internet)
export const SAVE_TIMEOUT_MS = 15000;
