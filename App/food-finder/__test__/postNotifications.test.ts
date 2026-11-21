import { pickPostRecipients, postNotificationMessage } from "@/services/postNotificationService";

jest.mock("firebase/firestore", () => ({}));

describe("pickPostRecipients", () => {
  it("notifies the other members of the Wi-Fi network, never the author", () => {
    expect(pickPostRecipients("me", ["me", "alice", "bob"], [])).toEqual([
      { recipientId: "alice", type: "network_post" },
      { recipientId: "bob", type: "network_post" },
    ]);
  });

  it("tells people who liked the restaurant elsewhere, even outside the network", () => {
    expect(pickPostRecipients("me", [], ["carol"])).toEqual([
      { recipientId: "carol", type: "restaurant_post" },
    ]);
  });

  it("sends one notification per person, the restaurant one first", () => {
    expect(pickPostRecipients("me", ["alice"], ["alice", "alice"])).toEqual([
      { recipientId: "alice", type: "restaurant_post" },
    ]);
  });

  it("limits the number of notifications", () => {
    const members = Array.from({ length: 50 }, (_, index) => `user${index}`);
    expect(pickPostRecipients("me", members, [], 10)).toHaveLength(10);
  });
});

describe("postNotificationMessage", () => {
  it("explains why the person is notified", () => {
    expect(postNotificationMessage("network_post", "Roma")).toBe('recommended "Roma" on your Wi-Fi');
    expect(postNotificationMessage("restaurant_post", "Roma")).toBe(
      'also recommended "Roma", a restaurant you liked',
    );
  });
});
