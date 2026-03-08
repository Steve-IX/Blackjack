import { describe, it, expect } from "vitest";
import {
  canHit,
  canDouble,
  canSplit,
  canSurrender,
  dealerShouldHit,
  determineWinner,
  getPayout,
} from "@/game/rules";
import { evaluateHand } from "@/game/hand";
import type { Card, PlayerHandState } from "@/game/types";

function card(suit: Card["suit"], rank: Card["rank"], id?: string): Card {
  return { suit, rank, id: id ?? `${suit}-${rank}` };
}

function hand(cards: Card[], bet = 10): PlayerHandState {
  const eval_ = evaluateHand(cards);
  return {
    ...eval_,
    bet,
    isComplete: false,
    isDoubled: false,
    isSurrendered: false,
  };
}

describe("rules", () => {
  it("canHit - false when bust", () => {
    const h = hand([
      card("hearts", "K"),
      card("spades", "K"),
      card("diamonds", "5"),
    ]);
    expect(canHit(h)).toBe(false);
  });

  it("canHit - true when under 21", () => {
    const h = hand([card("hearts", "5"), card("spades", "7")]);
    expect(canHit(h)).toBe(true);
  });

  it("canDouble - true on first action with 2 cards", () => {
    const h = hand([card("hearts", "5"), card("spades", "6")]);
    expect(canDouble(h, true, 2)).toBe(true);
  });

  it("canDouble - false after hit", () => {
    const h = hand([
      card("hearts", "5"),
      card("spades", "6"),
      card("diamonds", "2"),
    ]);
    expect(canDouble(h, false, 3)).toBe(false);
  });

  it("canSplit - true for same rank", () => {
    const hands = [hand([card("hearts", "8"), card("spades", "8")])];
    expect(canSplit(hands, 0, 100, 10)).toBe(true);
  });

  it("canSplit - true for K and Q", () => {
    const hands = [hand([card("hearts", "K"), card("spades", "Q")])];
    expect(canSplit(hands, 0, 100, 10)).toBe(true);
  });

  it("dealerShouldHit - hits on 16", () => {
    const h = evaluateHand([
      card("hearts", "K"),
      card("spades", "6"),
    ]);
    expect(dealerShouldHit(h)).toBe(true);
  });

  it("dealerShouldHit - stands on 17", () => {
    const h = evaluateHand([
      card("hearts", "K"),
      card("spades", "7"),
    ]);
    expect(dealerShouldHit(h)).toBe(false);
  });

  it("determineWinner - player bust loses", () => {
    const ph = evaluateHand([
      card("hearts", "K"),
      card("spades", "K"),
      card("diamonds", "5"),
    ]);
    const dh = evaluateHand([card("hearts", "5"), card("spades", "5")]);
    expect(determineWinner(ph, dh)).toBe("LOSS");
  });

  it("determineWinner - dealer bust player wins", () => {
    const ph = evaluateHand([card("hearts", "K"), card("spades", "9")]);
    const dh = evaluateHand([
      card("hearts", "K"),
      card("spades", "6"),
      card("diamonds", "9"),
    ]);
    expect(determineWinner(ph, dh)).toBe("WIN");
  });

  it("determineWinner - blackjack beats 21", () => {
    const ph = evaluateHand([card("hearts", "A"), card("spades", "K")]);
    const dh = evaluateHand([
      card("hearts", "K"),
      card("spades", "6"),
      card("diamonds", "5"),
    ]);
    expect(determineWinner(ph, dh)).toBe("BLACKJACK");
  });

  it("getPayout - blackjack 3:2", () => {
    expect(getPayout("BLACKJACK", 10)).toBe(25);
  });

  it("getPayout - win 1:1", () => {
    expect(getPayout("WIN", 10)).toBe(20);
  });

  it("getPayout - surrender half", () => {
    expect(getPayout("SURRENDER", 10)).toBe(5);
  });
});
