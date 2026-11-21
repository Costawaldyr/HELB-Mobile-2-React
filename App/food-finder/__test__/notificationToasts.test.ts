import { findNewNotifications } from "@/hooks/useNotificationToasts";
import type { AppNotification } from "@/types/models";

jest.mock("@/components/feedback/ToastProvider", () => ({ useToast: () => ({ show: jest.fn() }) }));

function notification(id: string, readAt: string | null = null): AppNotification {
  return {
    id,
    recipientId: "me",
    actorId: "alice",
    actorName: "Alice",
    actorPhotoUrl: null,
    type: "network_post",
    recommendationId: "r1",
    recommendationName: "Roma",
    commentId: null,
    parentCommentId: null,
    message: 'recommended "Roma" on your Wi-Fi',
    createdAt: "2026-11-20T10:00:00.000Z",
    readAt,
  };
}

describe("findNewNotifications", () => {
  it("only announces unread notifications that were not there before", () => {
    const seen = new Set(["old"]);
    const result = findNewNotifications(
      [notification("old"), notification("new"), notification("read", "2026-11-20T11:00:00.000Z")],
      seen,
    );
    expect(result.map((item) => item.id)).toEqual(["new"]);
  });
});
