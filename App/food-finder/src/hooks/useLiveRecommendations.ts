import type { Recommendation } from "@/types/models";
import type { Unsubscribe } from "firebase/firestore";
import { useEffect, useState } from "react";

export type Subscribe = (
  key: string,
  onData: (recommendations: Recommendation[]) => void,
  onError: (error: Error) => void,
) => Unsubscribe;

type State = {
  key: string | null;
  recommendations: Recommendation[];
  loading: boolean;
  error: string | null;
};

const LOAD_ERROR_MESSAGE = "Could not load recommendations. Check your connection.";
const EMPTY_STATE: State = { key: null, recommendations: [], loading: false, error: null };

export function useLiveRecommendations(key: string | null, subscribe: Subscribe) {
  const [state, setState] = useState<State>({ ...EMPTY_STATE, loading: true });

  useEffect(() => {
    if (!key) return;
    return subscribe(
      key,
      (recommendations) => setState({ key, recommendations, loading: false, error: null }),
      () => setState({ key, recommendations: [], loading: false, error: LOAD_ERROR_MESSAGE }),
    );
  }, [key, subscribe]);

  if (!key) return EMPTY_STATE;
  return state.key === key ? state : { ...EMPTY_STATE, key, loading: true };
}
