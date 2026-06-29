/**
 * Unit tests for the pure row→domain mappers.
 * Focus: deriveTitle thresholds (the hero badge is derived from kudos received,
 * there is no stored title column).
 */
import { describe, it, expect } from "vitest";
import { deriveTitle, mapMember, type MemberRow } from "./mappers";

describe("deriveTitle (kudos received → hero badge)", () => {
  it.each([
    [0, "New Hero"],
    [1, "New Hero"],
    [4, "New Hero"],
    [5, "Rising Hero"],
    [9, "Rising Hero"],
    [10, "Super Hero"],
    [20, "Super Hero"],
    [21, "Legend Hero"],
    [55, "Legend Hero"],
  ])("%i received → %s", (received, expected) => {
    expect(deriveTitle(received)).toBe(expected);
  });
});

describe("mapMember", () => {
  const base: MemberRow = {
    id: "u1",
    email: "u1@sun-asterisk.com",
    name: "U One",
    avatar_url: null,
    department: null,
    kudos_received_count: 12,
    kudos_sent_count: 3,
    hearts_received_count: 40,
    secret_box_opened_count: 1,
    secret_box_unopened_count: 2,
    stars: 1,
  };

  it("derives title from kudos_received_count (12 → Super Hero)", () => {
    expect(mapMember(base).title).toBe("Super Hero");
  });

  it("falls back to a placeholder avatar when avatar_url is null", () => {
    expect(mapMember(base).avatarUrl).toBe("/kudos/avatar-leader.png");
  });

  it("maps counters and empty department", () => {
    const m = mapMember(base);
    expect(m.kudosReceived).toBe(12);
    expect(m.heartsReceived).toBe(40);
    expect(m.department).toBe("");
  });
});
