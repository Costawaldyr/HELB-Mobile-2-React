import { SAVE_TIMEOUT_MS } from "@/constants/firestore";
import {
    createRecommendation,
    deleteRecommendation,
    subscribeToNetworkRecommendations,
    subscribeToUserRecommendations,
    toRecommendation,
} from "@/services/recommendationService";
import type { NewRecommendation } from "@/types/models";
import { onSnapshot, runTransaction, where } from "firebase/firestore";

// On remplace Firestore par des fonctions factices : on teste NOTRE logique, pas Firebase
jest.mock("firebase/firestore", () => ({
  collection: jest.fn((_db, name) => ({ collection: name })),
  // doc(collectionRef) sans id : Firestore génère un nouvel identifiant
  doc: jest.fn((first, collection, id) =>
    collection === undefined ? { collection: first.collection, id: "new-reco-id" } : { collection, id },
  ),
  increment: jest.fn((value) => `INCREMENT(${value})`),
  runTransaction: jest.fn(),
  onSnapshot: jest.fn(),
  query: jest.fn((ref, ...constraints) => ({ ref, constraints })),
  serverTimestamp: jest.fn(() => "SERVER_TIMESTAMP"),
  where: jest.fn((field, operator, value) => ({ field, operator, value })),
}));

const NEW_RECOMMENDATION: NewRecommendation = {
  restaurantId: "pizzeria-roma",
  restaurantName: "Pizzeria Roma",
  description: "Great pasta and friendly staff.",
  imageUrls: [],
  rating: 5,
  network: { ssid: "HELB", id: "HELB" },
  location: { latitude: null, longitude: null, address: "" },
  author: { id: "u1", name: "Costa", avatarUrl: null },
};

// Faux document Firestore
function fakeDoc(id: string, createdAt: string | null, extra = {}) {
  return {
    id,
    data: () => ({
      ...NEW_RECOMMENDATION,
      createdAt: createdAt ? { toDate: () => new Date(createdAt) } : null,
      ...extra,
    }),
  };
}

afterEach(() => jest.clearAllMocks());

// Fausse transaction : enregistre les écritures pour vérifier ce qui serait envoyé à Firestore
function fakeTransaction(existingDocs: Record<string, object>) {
  const transaction = {
    get: jest.fn(async (ref: { id: string }) => ({
      exists: () => ref.id in existingDocs,
      data: () => existingDocs[ref.id],
    })),
    set: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  (runTransaction as jest.Mock).mockImplementation((_db, run) => run(transaction));
  return transaction;
}

describe("createRecommendation", () => {
  it("creates the restaurant with its first review when it does not exist", async () => {
    const transaction = fakeTransaction({});

    const id = await createRecommendation(NEW_RECOMMENDATION);

    expect(id).toBe("new-reco-id");
    expect(transaction.set).toHaveBeenCalledWith(
      { collection: "restaurants", id: "pizzeria-roma" },
      {
        name: "Pizzeria Roma",
        address: "",
        reviewCount: 1,
        ratingSum: 5,
        updatedAt: "SERVER_TIMESTAMP",
      },
    );
    expect(transaction.set).toHaveBeenCalledWith(
      { collection: "recommendations", id: "new-reco-id" },
      {
        ...NEW_RECOMMENDATION,
        likeCount: 0,
        likedBy: [],
        commentCount: 0,
        createdAt: "SERVER_TIMESTAMP",
      },
    );
  });

  it("adds one review to an existing restaurant", async () => {
    const transaction = fakeTransaction({ "pizzeria-roma": { reviewCount: 2, ratingSum: 7 } });

    await createRecommendation(NEW_RECOMMENDATION);

    expect(transaction.update).toHaveBeenCalledWith(
      { collection: "restaurants", id: "pizzeria-roma" },
      { reviewCount: "INCREMENT(1)", ratingSum: "INCREMENT(5)", updatedAt: "SERVER_TIMESTAMP" },
    );
  });

  it("fails with a readable message when the server never answers", async () => {
    jest.useFakeTimers();
    (runTransaction as jest.Mock).mockReturnValue(new Promise(() => undefined));

    const result = createRecommendation(NEW_RECOMMENDATION);
    const assertion = expect(result).rejects.toThrow(
      "Could not reach the server",
    );
    await jest.advanceTimersByTimeAsync(SAVE_TIMEOUT_MS);

    await assertion;
    jest.useRealTimers();
  });
});

describe("deleteRecommendation", () => {
  it("deletes the document and removes its review from the restaurant", async () => {
    const transaction = fakeTransaction({
      abc123: { restaurantId: "pizzeria-roma", rating: 4 },
      "pizzeria-roma": { reviewCount: 2, ratingSum: 9 },
    });

    await deleteRecommendation("abc123");

    expect(transaction.update).toHaveBeenCalledWith(
      { collection: "restaurants", id: "pizzeria-roma" },
      { reviewCount: "INCREMENT(-1)", ratingSum: "INCREMENT(-4)", updatedAt: "SERVER_TIMESTAMP" },
    );
    expect(transaction.delete).toHaveBeenCalledWith({ collection: "recommendations", id: "abc123" });
  });

  it("only deletes old recommendations that were never counted", async () => {
    const transaction = fakeTransaction({ old1: { rating: 3 } });

    await deleteRecommendation("old1");

    expect(transaction.update).not.toHaveBeenCalled();
    expect(transaction.delete).toHaveBeenCalledWith({ collection: "recommendations", id: "old1" });
  });
});

describe("toRecommendation", () => {
  it("converts the Firestore timestamp to an ISO string", () => {
    const result = toRecommendation(
      fakeDoc("r1", "2026-10-18T10:00:00.000Z") as never,
    );
    expect(result.id).toBe("r1");
    expect(result.createdAt).toBe("2026-10-18T10:00:00.000Z");
  });

  it("defaults the photos to an empty list", () => {
    const result = toRecommendation(
      fakeDoc("r1", "2026-10-18T10:00:00.000Z", {
        imageUrls: undefined,
      }) as never,
    );
    expect(result.imageUrls).toEqual([]);
  });
});

describe("subscriptions", () => {
  it("listens to the recommendations of one network, newest first", () => {
    const onData = jest.fn();
    const unsubscribe = jest.fn();
    (onSnapshot as jest.Mock).mockImplementation((_query, next) => {
      next({
        docs: [
          fakeDoc("old", "2026-10-01T10:00:00.000Z"),
          fakeDoc("new", "2026-10-18T10:00:00.000Z"),
        ],
      });
      return unsubscribe;
    });

    const stop = subscribeToNetworkRecommendations("HELB", onData, jest.fn());

    expect(where).toHaveBeenCalledWith("network.id", "==", "HELB");
    expect(
      onData.mock.calls[0][0].map((item: { id: string }) => item.id),
    ).toEqual(["new", "old"]);
    expect(stop).toBe(unsubscribe);
  });

  it("listens to the recommendations of one author", () => {
    (onSnapshot as jest.Mock).mockReturnValue(jest.fn());

    subscribeToUserRecommendations("u1", jest.fn(), jest.fn());

    expect(where).toHaveBeenCalledWith("author.id", "==", "u1");
  });

  it("forwards Firestore errors to the caller", () => {
    const onError = jest.fn();
    (onSnapshot as jest.Mock).mockImplementation((_query, _next, error) => {
      error(new Error("permission-denied"));
      return jest.fn();
    });

    subscribeToNetworkRecommendations("HELB", jest.fn(), onError);

    expect(onError).toHaveBeenCalledTimes(1);
  });
});
