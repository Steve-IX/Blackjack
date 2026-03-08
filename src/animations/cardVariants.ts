export const cardDeal = {
  initial: { x: -80, y: -200, opacity: 0, rotate: -5 },
  animate: {
    x: 0,
    y: 0,
    opacity: 1,
    rotate: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 25 },
  },
};

export const cardFlip = {
  initial: { rotateY: 0 },
  animate: { rotateY: 180 },
  transition: { duration: 0.4, ease: "easeInOut" as const },
};

export const chipStack = {
  initial: { scale: 0, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring" as const, stiffness: 400, damping: 20 },
  },
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const winPulse = {
  animate: {
    scale: [1, 1.05, 1],
    transition: { duration: 0.5, repeat: 2 },
  },
};

export const lossShake = {
  animate: {
    x: [0, -10, 10, -10, 10, 0],
    transition: { duration: 0.5 },
  },
};
