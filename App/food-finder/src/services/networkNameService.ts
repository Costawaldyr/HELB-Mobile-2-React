import { NETWORKS_COLLECTION } from "@/constants/firestore";
import { db } from "@/firebase/firebase";
import type { SharedNetworkName } from "@/types/models";
import { doc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from "firebase/firestore";

// Un utilisateur Android qui sait lire le nom du Wi-Fi l'enregistre ici.
// Les utilisateurs iOS du même réseau (même identifiant) le récupèrent ensuite.
export function shareNetworkName(networkId: string, name: string, userId: string) {
  return setDoc(
    doc(db, NETWORKS_COLLECTION, networkId),
    { name, sharedBy: userId, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export function subscribeToNetworkName(
  networkId: string,
  onName: (network: SharedNetworkName | null) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, NETWORKS_COLLECTION, networkId),
    (snapshot) => {
      const data = snapshot.data();
      onName(
        typeof data?.name === "string"
          ? { name: data.name, sharedBy: String(data.sharedBy ?? "") }
          : null,
      );
    },
    // Sans nom partagé l'app marche quand même : on affiche juste "Wi-Fi network"
    () => onName(null),
  );
}
