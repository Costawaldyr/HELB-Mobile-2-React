import type { UserProfile } from "@/types/models";

const UNKNOWN_USER_NAME = "Guest";

// On n'a besoin que de ces champs : le `User` de Firebase les contient, un objet de test aussi
export type UserLike = {
  uid?: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
};

export function getUserName(user: UserLike | null): string {
  if (!user) {
    return UNKNOWN_USER_NAME;
  }

  return (
    user.displayName?.trim() || user.email?.split("@")[0] || UNKNOWN_USER_NAME
  );
}

export function getUserInitial(user: UserLike | null): string {
  return getUserName(user).charAt(0).toUpperCase();
}

// Transforme l'utilisateur Firebase en données prêtes à afficher
export function toUserProfile(user: UserLike | null): UserProfile | null {
  if (!user || !user.uid) {
    return null;
  }

  return {
    id: user.uid,
    name: getUserName(user),
    email: user.email ?? "",
    initial: getUserInitial(user),
    photoUrl: user.photoURL ?? null,
  };
}
