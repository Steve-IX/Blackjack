# Blackjack - Premium Casino Game

A production-quality Blackjack game built with Next.js 16, TypeScript, TailwindCSS, Framer Motion, and Zustand. Features a premium casino-style UI with Web Audio API sounds, Framer Motion animations, and fully testable game logic.

## Features

- **Full Blackjack Rules**: Hit, Stand, Double Down, Split, Surrender
- **6-Deck Shoe**: Configurable deck count with automatic reshuffle at 25% remaining
- **3:2 Blackjack Payout**: Standard casino payouts
- **Responsive UI**: Works on desktop and mobile
- **Sound Effects**: Card deal, chip, win, and lose sounds via Web Audio API
- **Animations**: Framer Motion for smooth card dealing, win/loss feedback
- **Keyboard Shortcuts**: H (Hit), S (Stand), D (Double), P (Split), N (New Round)

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: TailwindCSS
- **Animation**: Framer Motion
- **State**: Zustand with localStorage persistence (balance, deck count)
- **Testing**: Vitest
- **Linting**: ESLint, Prettier

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

### Testing

```bash
npm run test
```

### Linting

```bash
npm run lint
```

## Project Structure

```
src/
├── app/              # Next.js App Router
├── components/game/  # Blackjack UI components
├── game/             # Pure game logic (deck, hand, rules)
├── store/            # Zustand state
├── hooks/            # useAudio, useGameActions
├── lib/              # Web Audio utilities
├── animations/       # Framer Motion variants
└── __tests__/        # Vitest tests
```

## Game Rules

- Dealer stands on 17 (hard and soft)
- Blackjack pays 3:2
- Surrender returns half bet
- Split available on pairs and 10-value cards
- Double down on first two cards only
