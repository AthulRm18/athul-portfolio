"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AthulSignatureProps {
  className?: string;
}

const STROKES: { d: string; delay: number; duration: number }[] = [
  // Capital A stem (left up to apex, down right leg)
  { d: "M 8 52 C 14 38, 21 20, 26 14 C 29 14, 33 34, 38 52", delay: 0.2, duration: 0.48 },
  // Capital A crossbar
  { d: "M 14 37 Q 27 35 42 34", delay: 0.64, duration: 0.25 },
  // "t" vertical stroke + hook
  { d: "M 54 18 C 52 34, 51 47, 53 51 C 55 54, 60 53, 65 47", delay: 0.86, duration: 0.34 },
  // "h" ascender loop & stem
  { d: "M 65 47 C 70 38, 76 20, 74 13 C 72 11, 69 26, 70 52", delay: 1.14, duration: 0.38 },
  // "h" arch
  { d: "M 70 43 C 74 35, 82 34, 84 39 C 85 45, 84 51, 88 52", delay: 1.48, duration: 0.28 },
  // "u" connected double curve
  {
    d: "M 88 52 C 92 52, 95 43, 97 36 C 96 47, 97 52, 102 52 C 107 52, 110 44, 112 36 C 111 46, 112 52, 117 52",
    delay: 1.70,
    duration: 0.42,
  },
  // "l" ascender loop & finish tail
  { d: "M 117 52 C 123 44, 130 22, 129 13 C 128 11, 123 24, 124 47 C 124 53, 130 53, 138 47", delay: 2.06, duration: 0.40 },
  // "t" crossbar
  { d: "M 46 29 Q 54 27 63 27", delay: 2.42, duration: 0.22 },
];

export function AthulSignature({ className }: AthulSignatureProps) {
  const prefersReduced = useReducedMotion();

  return (
    <span
      className={cn(
        "relative inline-flex items-baseline select-none",
        className
      )}
      aria-label="Athul."
    >
      <span className="sr-only">Athul.</span>
      <svg
        viewBox="0 0 158 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="inline-block h-[1.12em] w-auto overflow-visible translate-y-[0.14em]"
      >
        {STROKES.map((stroke, idx) => (
          <motion.path
            key={idx}
            d={stroke.d}
            stroke="currentColor"
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : {
                    pathLength: {
                      duration: stroke.duration,
                      delay: stroke.delay,
                      ease: [0.32, 0, 0.22, 1],
                    },
                    opacity: {
                      duration: 0.05,
                      delay: stroke.delay,
                    },
                  }
            }
          />
        ))}

        {/* Final signature period dot */}
        <motion.circle
          cx={146}
          cy={50}
          r={2.5}
          fill="currentColor"
          initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.16, delay: 2.62, ease: "easeOut" }
          }
        />
      </svg>
    </span>
  );
}
