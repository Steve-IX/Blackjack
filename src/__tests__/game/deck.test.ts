import { describe, it, expect, vi, beforeEach } from "vitest";
import { createDeck, shuffle, needsReshuffle } from "@/game/deck";

describe("deck", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  it("creates a single deck of 52 cards", () => {
    const deck = createDeck(1);
    expect(deck).toHaveLength(52);
    const suits = new Set(deck.map((c) => c.suit));
    expect(suits.size).toBe(4);
    const ranks = new Set(deck.map((c) => c.rank));
    expect(ranks.size).toBe(13);
  });

  it("creates multiple decks", () => {
    const deck = createDeck(6);
    expect(deck).toHaveLength(312);
  });

  it("shuffle returns new array", () => {
    const arr = [1, 2, 3];
    const result = shuffle(arr);
    expect(result).not.toBe(arr);
    expect(result).toHaveLength(3);
  });

  it("shuffle preserves elements", () => {
    const arr = [1, 2, 3, 4, 5];
    const result = shuffle(arr);
    expect(result.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("needsReshuffle returns true when below threshold", () => {
    expect(needsReshuffle(50, 6, 0.25)).toBe(true);
    expect(needsReshuffle(79, 6, 0.25)).toBe(false); // 6*52*0.25 = 78, 79 > 78
  });
});
