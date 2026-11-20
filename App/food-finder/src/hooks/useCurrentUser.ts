import { auth } from "@/firebase/firebase";
import type { UserProfile } from "@/types/models";
import { toUserProfile } from "@/utils/userDisplay";
import { onIdTokenChanged } from "firebase/auth";
import { useEffect, useState } from "react";

// Utilisateur connecté, mis à jour automatiquement.
// onIdTokenChanged (et pas onAuthStateChanged) car il se déclenche aussi quand
// `updateProfile` change le nom juste après l'inscription.
export function useCurrentUser(): UserProfile | null {
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    toUserProfile(auth.currentUser),
  );

  useEffect(() => {
    return onIdTokenChanged(auth, (user) => setProfile(toUserProfile(user)));
  }, []);

  return profile;
}
