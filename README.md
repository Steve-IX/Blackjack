# Blackjack - Premium Casino Game

A production-quality Blackjack game built with Next.js 14, TypeScript, TailwindCSS, Framer Motion, and Zustand. Features a premium casino-style UI with glassmorphism, Web Audio API sounds, and fully testable game logic.

## Features

- **Full Blackjack Rules**: Hit, Stand, Double Down, Split, Surrender
- **6-Deck Shoe**: Configurable deck count with automatic reshuffle
- **3:2 Blackjack Payout**: Standard casino payouts
- **Responsive UI**: Works on desktop and mobile
- **Sound Effects**: Card deal, chip, win, and lose sounds via Web Audio API
- **Animations**: Framer Motion for smooth card dealing and interactions

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: TailwindCSS, glassmorphism design
- **Animation**: Framer Motion
- **State**: Zustand with localStorage persistence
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
