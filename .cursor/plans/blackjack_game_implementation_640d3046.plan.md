---
name: Blackjack Game Implementation
overview: Design and implement a production-quality Blackjack game from scratch using Next.js 14 App Router, TypeScript, TailwindCSS, Framer Motion, and Zustand. The game will feature a premium casino-style UI with glassmorphism, Web Audio API sounds, fully testable game logic, and professional code structure.
todos: []
isProject: false
---

# Production Blackjack Game - Implementation Plan

## Architecture Overview

```mermaid
flowchart TB
    subgraph UI [Presentation Layer]
        Table[BlackjackTable]
        Cards[CardComponents]
        Chips[ChipBetting]
        Actions[ActionButtons]
    end

    subgraph State [State Layer]
        GameStore[Zustand GameStore]
    end

    subgraph Logic [Game Logic - Pure TS]
        Deck[Deck/Shuffle]
        Hand[Hand Evaluation]
        Rules[Blackjack Rules]
    end

    subgraph Audio [Audio Layer]
        WebAudio[Web Audio API]
    end

    Table --> GameStore
    GameStore --> Deck
    GameStore --> Hand
    GameStore --> Rules
    GameStore --> WebAudio
    GameStore --> Cards
    GameStore --> Actions
```



---

## Phase 1: Project Scaffolding

**Initialize Next.js 14 with App Router:**

```bash
npx create-next-app@latest blackjack --typescript --tailwind --eslint --app --src-dir
```

**Add dependencies:**

- `zustand` - state management
- `framer-motion` - animations

**Configure tooling:**

- ESLint + Prettier (`.prettierrc`, `.eslintrc.json`)
- `tsconfig.json` with strict mode

**Target folder structure:**

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── game/
│   │   ├── BlackjackTable.tsx
│   │   ├── Card.tsx
│   │   ├── CardHand.tsx
│   │   ├── ChipStack.tsx
│   │   ├── BettingArea.tsx
│   │   └── ActionButtons.tsx
│   └── ui/
│       └── ... (shared components)
├── game/
│   ├── deck.ts
│   ├── hand.ts
│   ├── rules.ts
│   └── types.ts
├── store/
│   └── gameStore.ts
├── hooks/
│   ├── useGameActions.ts
│   └── useAudio.ts
├── lib/
│   └── audio.ts
├── animations/
│   └── cardVariants.ts
├── assets/
│   └── sounds/ (placeholders - Web Audio generates)
└── __tests__/
    ├── game/
    └── store/
```

---

## Phase 2: Game Logic (Pure TypeScript)

**Files:** `src/game/types.ts`, `deck.ts`, `hand.ts`, `rules.ts`

**Core types:**

- `Card` - suit, rank, id
- `Hand` - cards[], value, isBlackjack, isBust, isSoft
- `GamePhase` - BETTING | DEALING | PLAYER_TURN | DEALER_TURN | RESULT

`**deck.ts`:**

- `createDeck(numDecks: number)` - 52 cards × N
- `shuffle<T>(array: T[])` - Fisher-Yates
- `Shoe` class - draw(), needsReshuffle(threshold)

`**hand.ts`:**

- `evaluateHand(cards)` - Ace as 1/11 logic, returns best value
- `isBlackjack(cards)` - exactly 2 cards, value 21
- `isBust(value)` - value > 21
- `isSoft(hand)` - has Ace counted as 11

`**rules.ts`:**

- `canHit(hand)`, `canStand()`, `canDouble(hand, gameState)`, `canSplit(hand, gameState)`
- `dealerShouldHit(hand)` - stand on 17 (hard and soft)
- `determineWinner(playerHand, dealerHand)` - WIN | LOSS | PUSH
- `getPayout(hand, bet, outcome)` - 3:2 blackjack, 2:1 split/double

All logic is **pure functions** - no DOM, no side effects. Fully unit-testable with Vitest.

---

## Phase 3: State Management (Zustand)

**File:** `src/store/gameStore.ts`

**Store shape:**

```ts
interface GameState {
  phase: GamePhase;
  balance: number;
  currentBet: number;
  playerHands: Hand[];
  dealerHand: Hand;
  shoe: Card[];
  roundHistory: RoundResult[];
  deckCount: number; // configurable, default 6
}
```

**Actions:**

- `placeBet(amount)`, `clearBet()`
- `deal()`, `hit(handIndex)`, `stand(handIndex)`, `double(handIndex)`, `split(handIndex)`, `surrender(handIndex)`
- `startNewRound()`
- `setDeckCount(n)`

**Persistence:** `balance` persisted to `localStorage` via Zustand middleware.

---

## Phase 4: UI Components

`**BlackjackTable.tsx`**

- Green felt background (e.g. `#0d5c2e`, subtle texture)
- Glassmorphism panel for balance/chip display
- Centered layout, max-width ~1200px
- Dealer area (top), player area (bottom), action buttons

`**Card.tsx`**

- SVG or CSS-based card (suit symbols, rank)
- Face-down (card back) and face-up states
- Framer Motion: `layout`, `animate` for slide-in, flip

`**CardHand.tsx`**

- Renders cards with staggered animation
- Hand value display
- Split hand layout (side-by-side)

`**ChipStack.tsx` / `BettingArea.tsx**`

- Denomination chips (1, 5, 25, 100, 500)
- Click to add, visual stacking
- Framer Motion: chip fly animation when bet placed

`**ActionButtons.tsx**`

- Hit, Stand, Double, Split, Surrender, New Round
- Disabled based on `can*` rules
- Keyboard shortcuts: H, S, D, P, N

---

## Phase 5: Animations (Framer Motion)

`**src/animations/cardVariants.ts**`

- Card deal: slide from deck + slight rotation
- Dealer hole card flip: `rotateY` 0 → 180deg
- Chip stack: scale + stagger children
- Win/loss: pulse, glow, confetti-style particles (optional)

**Pattern:**

- Use `AnimatePresence` for enter/exit
- `layout` for responsive reflows
- Spring physics for natural feel

---

## Phase 6: Sound (Web Audio API)

**File:** `src/lib/audio.ts`

**Approach:** Synthesize sounds with `OscillatorNode` and `GainNode` (no external files needed):

- **Deal:** Short white noise burst
- **Chip:** Soft “tick” (sine wave)
- **Win:** Ascending tones
- **Lose:** Descending tone

**Hook:** `useAudio()` - enables sound on user interaction (browser autoplay policy).

---

## Phase 7: Styling and Polish

**Tailwind:**

- Custom theme: felt green, gold accents, dark overlays
- Glassmorphism: `backdrop-blur`, `bg-white/10`, `border-white/20`
- Responsive: `md:`, `lg:` breakpoints for table scale

**Visual hierarchy:**

- Clear contrast for cards on felt
- Shadow/depth for chips and cards
- Hover states on buttons and chips

---

## Phase 8: Testing

**Vitest** for game logic:

- `deck.test.ts` - shuffle randomness, draw order, reshuffle
- `hand.test.ts` - Ace logic, blackjack detection, bust
- `rules.test.ts` - canHit/canDouble/canSplit, dealer behavior, payout
- `gameStore.test.ts` - state transitions (optional, if store is thin)

No UI tests in initial scope; logic coverage is primary goal.

---

## Phase 9: Optional Advanced Features

**Dark/Light mode:** CSS variables + Tailwind dark: prefix, toggle in header.

**Statistics:** Track wins/losses/blackjacks in store, persist to localStorage, display in sidebar/modal.

**Card counting practice:** Separate route with hint overlay (Hi-Lo count display).

**Multiplayer-ready:** State actions and types designed so a future WebSocket layer can dispatch the same actions; no immediate WebSocket implementation.

---

## Key File Responsibilities


| File                 | Responsibility                              |
| -------------------- | ------------------------------------------- |
| `game/types.ts`      | All shared types                            |
| `game/deck.ts`       | Deck creation, shuffle, shoe                |
| `game/hand.ts`       | Hand evaluation, blackjack/bust             |
| `game/rules.ts`      | Valid moves, dealer logic, payout           |
| `store/gameStore.ts` | Single source of truth                      |
| `BlackjackTable.tsx` | Orchestrates layout and subcomponents       |
| `page.tsx`           | Renders table, provides store/audio context |


---

## Execution Order

1. Scaffold Next.js + deps + tooling
2. Implement `game/` (types, deck, hand, rules) + tests
3. Implement Zustand store
4. Build UI components (Card, CardHand, Chips, BettingArea, ActionButtons)
5. Compose BlackjackTable and wire to store
6. Add Framer Motion animations
7. Add Web Audio API sounds
8. Tailwind polish (glassmorphism, responsive)
9. README with run instructions

---

## Run Instructions (for README)

```bash
npm install
npm run dev
# Open http://localhost:3000
npm run test
npm run lint
```

---

## Dependencies Summary

```json
{
  "dependencies": {
    "next": "^14.x",
    "react": "^18.x",
    "react-dom": "^18.x",
    "framer-motion": "^11.x",
    "zustand": "^4.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "tailwindcss": "^3.x",
    "vitest": "^2.x",
    "eslint": "^8.x",
    "prettier": "^3.x"
  }
}
```

