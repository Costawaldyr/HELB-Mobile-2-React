export interface User {
  id: string;
  displayName: string;
  avatarUrl?: string;
}

// Informations de l'utilisateur connecté, prêtes à afficher (header, profil)
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  initial: string;
  photoUrl: string | null;
}

export interface RecommendationComment {
  id: string;
  author: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  message: string;
  createdAt: string;
  likes: number;
  likedBy: string[];
  parentCommentId: string | null;
}

export type NotificationType =
  | "post_like"
  | "comment"
  | "reply"
  | "comment_like"
  // Quelqu'un a publié une recommandation sur un réseau Wi-Fi dont je suis membre
  | "network_post"
  // Quelqu'un a publié sur un restaurant que j'ai aimé dans une autre recommandation
  | "restaurant_post";

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorPhotoUrl: string | null;
  type: NotificationType;
  recommendationId: string;
  recommendationName: string;
  commentId: string | null;
  parentCommentId: string | null;
  message: string;
  createdAt: string;
  readAt: string | null;
}

export interface RecommendationLocation {
  // null quand l'adresse a été tapée à la main (pas de coordonnées GPS)
  latitude: number | null;
  longitude: number | null;
  address: string;
}

export interface Recommendation {
  id: string;
  // Relie la recommandation à son restaurant (voir utils/restaurantId.ts)
  restaurantId: string;
  restaurantName: string;
  description: string;
  // Photos réduites, stockées sous forme de data URI (voir imageService)
  imageUrls: string[];
  rating: number;
  likeCount: number;
  likedBy: string[];
  commentCount?: number;
  comments?: RecommendationComment[];
  // WIFI
  network: {
    ssid: string;
    id: string;
  };

  // LOCATION
  location: RecommendationLocation;

  // AUTHOR
  author: {
    id: string;
    name: string;
    // Firestore refuse `undefined`, d'où null
    avatarUrl: string | null;
  };
  createdAt: string;
}

// Ce que l'on envoie à Firestore : l'id et la date sont ajoutés par la base
export type NewRecommendation = Omit<Recommendation, "id" | "createdAt" | "likeCount" | "likedBy" | "commentCount" | "comments">;

// Statistiques d'un restaurant (document "restaurants/{id}"), toutes recos confondues
export interface RestaurantStats {
  id: string;
  name: string;
  reviewCount: number;
  // null quand il n'y a plus aucun avis
  averageRating: number | null;
}

// Document "networks/{id}" : le nom du Wi-Fi partagé par un utilisateur Android,
// pour que les utilisateurs iOS (qui ne peuvent pas le lire) le voient aussi
export interface SharedNetworkName {
  name: string;
  sharedBy: string;
}

export interface DetectedNetwork {
  id?: string | null;
  type: string;
  isConnected: boolean;
  isWifi: boolean;
  ssid: string | null;
  ssidAvailable: boolean;
  // Android : true si la localisation est autorisée (nécessaire pour lire le SSID).
  // iOS : toujours false, le SSID n'est jamais lu.
  permissionGranted: boolean;
  message: string;
}
