import { useLiveRecommendations } from "@/hooks/useLiveRecommendations";
import type { Recommendation } from "@/types/models";
import { act, renderHook } from "@testing-library/react-native";

describe("useLiveRecommendations", () => {
  it("does not subscribe and is not loading when there is no key", async () => {
    const subscribe = jest.fn();

    const { result } = await renderHook(() =>
      useLiveRecommendations(null, subscribe),
    );

    expect(subscribe).not.toHaveBeenCalled();
    expect(result.current).toEqual({
      key: null,
      recommendations: [],
      loading: false,
      error: null,
    });
  });

  it("starts loading, then exposes the data sent by the subscription", async () => {
    let sendData: (items: Recommendation[]) => void = () => undefined;
    const subscribe = jest.fn((_key, onData) => {
      sendData = onData;
      return jest.fn();
    });

    const { result } = await renderHook(() =>
      useLiveRecommendations("HELB", subscribe),
    );
    expect(result.current.loading).toBe(true);

    await act(async () => sendData([{ id: "r1" } as Recommendation]));

    expect(result.current.loading).toBe(false);
    expect(result.current.recommendations).toHaveLength(1);
  });

  it("exposes a readable error when the subscription fails", async () => {
    let sendError: (error: Error) => void = () => undefined;
    const subscribe = jest.fn((_key, _onData, onError) => {
      sendError = onError;
      return jest.fn();
    });

    const { result } = await renderHook(() =>
      useLiveRecommendations("HELB", subscribe),
    );
    await act(async () => sendError(new Error("permission-denied")));

    expect(result.current.error).toContain("Could not load");
    expect(result.current.loading).toBe(false);
  });

  it("stops listening when the screen is closed", async () => {
    const unsubscribe = jest.fn();
    const subscribe = jest.fn(() => unsubscribe);

    const { unmount } = await renderHook(() =>
      useLiveRecommendations("HELB", subscribe),
    );
    await unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
