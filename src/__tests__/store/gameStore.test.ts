import { describe, it, expect, beforeEach } from "vitest";
import { useGameStore } from "@/store/gameStore";

describe("gameStore", () => {
  beforeEach(() => {
    useGameStore.setState({
      phase: "BETTING",
      balance: 1000,
      currentBet: 0,
      playerHands: [],
      dealerHand: { cards: [], hiddenCount: 0 },
      shoe: useGameStore.getState().shoe,
    });
  });

  it("placeBet increases currentBet when balance allows", () => {
    const { placeBet } = useGameStore.getState();
    placeBet(100);
    expect(useGameStore.getState().currentBet).toBe(100);
  });

  it("placeBet does not exceed balance", () => {
    const { placeBet } = useGameStore.getState();
    placeBet(500);
    placeBet(600); // Would exceed
    expect(useGameStore.getState().currentBet).toBe(500);
  });

  it("clearBet resets currentBet", () => {
    const { placeBet, clearBet } = useGameStore.getState();
    placeBet(100);
    clearBet();
    expect(useGameStore.getState().currentBet).toBe(0);
  });

  it("deal transitions to PLAYER_TURN with valid bet", () => {
    const { placeBet, deal } = useGameStore.getState();
    placeBet(50);
    deal();
    const state = useGameStore.getState();
    expect(state.phase).toBe("PLAYER_TURN");
    expect(state.playerHands).toHaveLength(1);
    expect(state.playerHands[0].cards).toHaveLength(2);
    expect(state.dealerHand.cards).toHaveLength(2);
  });

  it("deal does nothing without bet", () => {
    const { deal } = useGameStore.getState();
    deal();
    expect(useGameStore.getState().phase).toBe("BETTING");
  });

  it("setDeckCount clamps to 1-8", () => {
    const { setDeckCount } = useGameStore.getState();
    setDeckCount(0);
    expect(useGameStore.getState().deckCount).toBe(1);
    setDeckCount(10);
    expect(useGameStore.getState().deckCount).toBe(8);
  });
});
