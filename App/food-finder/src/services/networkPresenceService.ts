import { NETWORK_MEMBERS_COLLECTION, NETWORK_PRESENCE_COLLECTION } from "@/constants/firestore";
import { db } from "@/firebase/firebase";
import type { UserProfile } from "@/types/models";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { Platform } from "react-native";

// "ios" ou "android" : sert à montrer que les deux plateformes se retrouvent sur le même réseau
export type MemberPlatform = "ios" | "android" | "unknown";

export type NetworkMember = {
  id: string;
  name: string;
  photoUrl: string | null;
  platform: MemberPlatform;
  lastSeenAt: number;
};

function toMemberPlatform(value: unknown): MemberPlatform {
  return value === "ios" || value === "android" ? value : "unknown";
}

function presenceRef(networkId: string, userId: string) {
  return doc(db, NETWORK_PRESENCE_COLLECTION, `${networkId}_${userId}`);
}

export function keepNetworkPresence(networkId: string, user: UserProfile) {
  return setDoc(presenceRef(networkId, user.id), {
    networkId,
    userId: user.id,
    name: user.name,
    photoUrl: user.photoUrl,
    platform: Platform.OS,
    lastSeen: serverTimestamp(),
  });
}

// Mémorise que l'utilisateur fait partie de ce réseau (une fois par ouverture de l'app).
// Contrairement à la présence, ce document n'est jamais supprimé : il permet de prévenir
// les membres d'une nouvelle recommandation même quand ils ne sont pas connectés.
export function joinNetwork(networkId: string, user: UserProfile) {
  return setDoc(
    doc(db, NETWORK_MEMBERS_COLLECTION, `${networkId}_${user.id}`),
    { networkId, userId: user.id, name: user.name, lastSeen: serverTimestamp() },
    { merge: true },
  );
}

export function removeNetworkPresence(networkId: string, userId: string) {
  return deleteDoc(presenceRef(networkId, userId));
}

export function subscribeToNetworkMembers(
  networkId: string,
  onMembers: (members: NetworkMember[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const membersQuery = query(
    collection(db, NETWORK_PRESENCE_COLLECTION),
    where("networkId", "==", networkId),
  );

  return onSnapshot(
    membersQuery,
    (snapshot) => {
      const members = snapshot.docs.map((item) => {
        const data = item.data();
        return {
          id: String(data.userId ?? item.id),
          name: String(data.name ?? "FoodFinder member"),
          photoUrl: typeof data.photoUrl === "string" ? data.photoUrl : null,
          platform: toMemberPlatform(data.platform),
          lastSeenAt: data.lastSeen?.toDate?.()?.getTime?.() ?? 0,
        };
      });
      onMembers(members);
    },
    onError,
  );
}
