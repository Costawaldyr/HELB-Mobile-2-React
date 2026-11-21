import { shareNetworkName, subscribeToNetworkName } from "@/services/networkNameService";
import type { DetectedNetwork, SharedNetworkName } from "@/types/models";
import { useEffect, useState } from "react";

type NetworkNameState = { networkId: string | null; shared: SharedNetworkName | null };

// Nom à afficher pour le réseau actuel :
// 1. le SSID lu sur ce téléphone (Android uniquement)
// 2. sinon le nom partagé par un autre membre du même réseau (cas des iPhone)
// 3. sinon null : l'écran affiche un nom générique
export function useNetworkName(network: DetectedNetwork | null, userId: string | null) {
  const networkId = network?.id ?? null;
  const localName = network?.ssid ?? null;
  const [state, setState] = useState<NetworkNameState>({ networkId: null, shared: null });

  useEffect(() => {
    if (!networkId) return;
    return subscribeToNetworkName(networkId, (shared) => setState({ networkId, shared }));
  }, [networkId]);

  // On attend d'avoir lu le nom déjà enregistré avant d'écrire (bug corrigé : on écrivait
  // à chaque ouverture), puis on n'écrit que si le nom a changé.
  const isLoaded = state.networkId === networkId;
  const sharedName = isLoaded ? state.shared?.name ?? null : null;
  useEffect(() => {
    if (!isLoaded || !networkId || !localName || !userId || localName === sharedName) return;
    shareNetworkName(networkId, localName, userId).catch(() => undefined);
  }, [isLoaded, networkId, localName, userId, sharedName]);

  if (!networkId) {
    return { name: null, isSharedName: false };
  }
  return {
    name: localName ?? sharedName,
    // true quand le nom vient d'un autre téléphone (utile pour l'écran de test)
    isSharedName: !localName && Boolean(sharedName),
  };
}
