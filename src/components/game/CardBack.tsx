"use client";

import { memo } from "react";

interface CardBackProps {
  className?: string;
}

export const CardBack = memo(function CardBack({ className = "" }: CardBackProps) {
  return (
    <div
      className={`rounded-lg overflow-hidden border-2 border-indigo-700/80 shadow-card ${className}`}
      style={{
        background:
          "linear-gradient(135deg, #312e81 0%, #4338ca 25%, #4f46e5 50%, #4338ca 75%, #312e81 100%)",
        backgroundSize: "200% 200%",
        boxShadow:
          "inset 0 0 0 2px rgba(99, 102, 241, 0.5), inset 0 -4px 8px rgba(0,0,0,0.3), 0 4px 6px -1px rgba(0,0,0,0.3)",
      }}
    >
      <div className="w-full h-full relative flex items-center justify-center p-2">
        {/* Diamond weave pattern */}
        <svg
          viewBox="0 0 40 40"
          className="absolute inset-0 w-full h-full opacity-30"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="diamond-weave"
              x="0"
              y="0"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 10 L 10 0 L 20 10 L 10 20 Z"
                fill="none"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth="0.5"
              />
              <path
                d="M 10 0 L 20 10 L 10 20 L 0 10 Z"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#diamond-weave)" />
        </svg>
        <span className="text-3xl md:text-4xl text-indigo-300/50 font-bold drop-shadow-md relative z-10">
          ?
        </span>
      </div>
    </div>
  );
});
