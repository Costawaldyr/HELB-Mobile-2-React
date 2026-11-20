import {
    getUserInitial,
    getUserName,
    toUserProfile,
} from "@/utils/userDisplay";

describe("userDisplay", () => {
  it("prefers the display name", () => {
    expect(getUserName({ displayName: "  Costa ", email: "c@x.be" })).toBe(
      "Costa",
    );
  });

  it("falls back to the part of the email before @", () => {
    expect(getUserName({ displayName: null, email: "waldyr@mail.com" })).toBe(
      "waldyr",
    );
  });

  it("uses Guest when there is no user", () => {
    expect(getUserName(null)).toBe("Guest");
  });

  it("builds an uppercase initial", () => {
    expect(getUserInitial({ displayName: "costa" })).toBe("C");
  });

  it("builds a profile with photo or without", () => {
    const profile = toUserProfile({
      uid: "u1",
      displayName: "Costa",
      email: "c@x.be",
      photoURL: "https://img/p.jpg",
    });
    expect(profile).toEqual({
      id: "u1",
      name: "Costa",
      email: "c@x.be",
      initial: "C",
      photoUrl: "https://img/p.jpg",
    });
    expect(toUserProfile({ uid: "u2", email: "a@x.be" })?.photoUrl).toBeNull();
  });

  it("returns null when nobody is signed in", () => {
    expect(toUserProfile(null)).toBeNull();
  });
});
