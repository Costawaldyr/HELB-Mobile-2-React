import {
  joinNetwork,
  keepNetworkPresence,
  removeNetworkPresence,
  subscribeToNetworkMembers,
  type NetworkMember,
} from "@/services/networkPresenceService";
import type { UserProfile } from "@/types/models";
import { useEffect, useState } from "react";

const ACTIVE_WINDOW_MS = 90_000;
const PRESENCE_REFRESH_MS = 30_000;

type State = {
  networkId: string | null;
  members: NetworkMember[];
  error: string | null;
};

const EMPTY_STATE: State = { networkId: null, members: [], error: null };

export function useNetworkCommunity(
  networkId: string | null,
  user: UserProfile | null,
  publishPresence = true,
) {
  const [state, setState] = useState<State>(EMPTY_STATE);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), PRESENCE_REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!networkId || !user) return;

    let active = true;
    const heartbeat = () => {
      keepNetworkPresence(networkId, user).catch(() => {
        if (active) {
          setState((current) => ({
            ...current,
            networkId,
            error: "Could not publish your network presence.",
          }));
        }
      });
    };

    if (publishPresence) {
      heartbeat();
      joinNetwork(networkId, user).catch(() => undefined);
    }
    const interval = publishPresence
      ? setInterval(heartbeat, PRESENCE_REFRESH_MS)
      : null;
    const unsubscribe = subscribeToNetworkMembers(
      networkId,
      (members) => {
        if (active) setState({ networkId, members, error: null });
      },
      () => {
        if (active) {
          setState((current) => ({
            ...current,
            networkId,
            error: "Could not load the network community.",
          }));
        }
      },
    );

    return () => {
      active = false;
      if (interval) clearInterval(interval);
      unsubscribe();
      if (publishPresence) {
        removeNetworkPresence(networkId, user.id).catch(() => undefined);
      }
    };
  }, [networkId, user, publishPresence]);

  if (!networkId || !user) return EMPTY_STATE;

  const currentState =
    state.networkId === networkId
      ? state
      : { networkId, members: [], error: null };
  const members = currentState.members.filter(
    (member) => now - member.lastSeenAt < ACTIVE_WINDOW_MS,
  );

  return { ...currentState, members };
}
