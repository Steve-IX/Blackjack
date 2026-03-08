import { describe, it, expect } from "vitest";
import {
  evaluateHand,
  isBlackjack,
  isBust,
  isSoft,
} from "@/game/hand";
import type { Card } from "@/game/types";

function card(suit: Card["suit"], rank: Card["rank"], id?: string): Card {
  return { suit, rank, id: id ?? `${suit}-${rank}` };
}

describe("hand", () => {
  it("evaluates number cards correctly", () => {
    const hand = [
      card("hearts", "5"),
      card("spades", "7"),
    ];
    expect(evaluateHand(hand).value).toBe(12);
  });

  it("evaluates face cards as 10", () => {
    const hand = [
      card("hearts", "K"),
      card("spades", "Q"),
    ];
    expect(evaluateHand(hand).value).toBe(20);
  });

  it("uses Ace as 11 when possible", () => {
    const hand = [
      card("hearts", "A"),
      card("spades", "6"),
    ];
    expect(evaluateHand(hand).value).toBe(17);
    expect(evaluateHand(hand).isSoft).toBe(true);
  });

  it("uses Ace as 1 when 11 would bust", () => {
    const hand = [
      card("hearts", "A"),
      card("spades", "K"),
      card("diamonds", "5"),
    ];
    expect(evaluateHand(hand).value).toBe(16);
  });

  it("multiple Aces", () => {
    const hand = [
      card("hearts", "A"),
      card("spades", "A"),
    ];
    expect(evaluateHand(hand).value).toBe(12); // 1+11 or 1+1, best is 12
  });

  it("detects blackjack", () => {
    expect(isBlackjack([card("hearts", "A"), card("spades", "K")])).toBe(true);
    expect(isBlackjack([card("hearts", "10"), card("spades", "A")])).toBe(true);
    expect(isBlackjack([card("hearts", "K"), card("spades", "Q")])).toBe(false);
  });

  it("detects bust", () => {
    expect(isBust(22)).toBe(true);
    expect(isBust(21)).toBe(false);
  });

  it("empty hand", () => {
    const result = evaluateHand([]);
    expect(result.value).toBe(0);
    expect(result.isBlackjack).toBe(false);
    expect(result.isBust).toBe(false);
  });
});
