import { getCurrentNetwork } from "@/services/networkService";
import { DetectedNetwork } from "@/types/models";
import * as Network from "expo-network";
import { useCallback, useEffect, useState } from "react";

// Le Wi-Fi peut changer sans que l'app le sache : on revérifie régulièrement
const NETWORK_POLL_INTERVAL_MS = 5000;

export function useNetwork() {
  const [network, setNetwork] = useState<DetectedNetwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // `loading` ne vaut true que pour la 1re détection : sinon l'écran clignoterait toutes les 5 s
  const refresh = useCallback(async () => {
    try {
      setNetwork(await getCurrentNetwork());
      setError(null);
    } catch (error) {
      setError("Unable to detect network");
      console.error("NETWORK ERROR", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialRefresh = setTimeout(() => refresh(), 0);
    const subscription = Network.addNetworkStateListener(() => {
      refresh();
    });

    const interval = setInterval(() => {
      refresh();
    }, NETWORK_POLL_INTERVAL_MS);

    return () => {
      clearTimeout(initialRefresh);
      subscription.remove();
      clearInterval(interval);
    };
  }, [refresh]);

  return {
    network,
    loading,
    error,
    refresh,
  };
}
