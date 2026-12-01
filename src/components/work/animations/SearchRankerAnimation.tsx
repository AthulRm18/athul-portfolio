"use client";

const ITEMS: { id: string; label: string; score: number; rank: number; demote?: boolean; promote?: boolean }[] = [
  { id: "r1", label: "TechFlow Pro",   score: 94, rank: 1, demote: false },
  { id: "r2", label: "QuickBuy Store", score: 71, rank: 2, demote: true  },
  { id: "r3", label: "Verified Goods", score: 88, rank: 3, promote: true },
];

export function SearchRankerAnimation() {
  return (
    <div
      className="absolute inset-0 flex flex-col justify-center px-5 py-6 gap-2.5"
      style={{ color: "var(--sky-fg, #fafafa)" }}
    >
      {/* Search bar */}
      <div
        className="flex items-center gap-2 border px-2.5 py-2 mb-1"
        style={{
          borderColor: "var(--sky-border, rgba(255,255,255,0.16))",
          background: "var(--sky-chip, rgba(255,255,255,0.05))",
        }}
      >
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" shapeRendering="crispEdges" aria-hidden className="opacity-55 shrink-0">
          <rect x="2" y="2" width="6" height="6" stroke="currentColor" strokeWidth="1.5" />
          <rect x="8" y="8" width="2" height="2" fill="currentColor" />
          <rect x="9" y="9" width="2" height="2" fill="currentColor" />
        </svg>
        <span className="text-[10px] font-mono opacity-55 truncate">wireless headphones</span>
        <span
          className="ml-auto text-[9px] font-mono opacity-45 shrink-0"
          style={{ animation: "sr-blink 4s steps(4) infinite" }}
        >
          re-rank
        </span>
      </div>

      {/* Rows */}
      <div className="flex flex-col gap-1.5">
        {ITEMS.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2.5 px-2.5 py-2"
            style={{
              border: "1px solid var(--sky-border, rgba(255,255,255,0.12))",
              background: "var(--sky-chip, rgba(255,255,255,0.04))",
              animation: item.promote
                ? "sr-up 4s steps(6) infinite"
                : item.demote
                ? "sr-down 4s steps(6) infinite"
                : undefined,
            }}
          >
            <div className="flex-1 min-w-0 flex items-center gap-1.5">
              <span className="text-[10.5px] font-mono truncate opacity-85">{item.label}</span>
              {item.demote && (
                <span
                  className="text-[8px] font-mono border px-1 shrink-0 opacity-45"
                  style={{
                    borderColor: "currentColor",
                    animation: "sr-ad 4s steps(4) infinite",
                  }}
                >
                  AD
                </span>
              )}
            </div>
            <div className="shrink-0 w-10 h-1.5 overflow-hidden bg-current/10">
              <div
                className="h-full"
                style={{
                  width: `${item.score}%`,
                  opacity: item.demote ? 0.35 : 0.8,
                  background:
                    "repeating-linear-gradient(to right, currentColor 0 3px, transparent 3px 5px)",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes sr-up {
          0%,30%   { transform:translateY(0); }
          45%,72%  { transform:translateY(-38px); }
          88%,100% { transform:translateY(0); }
        }
        @keyframes sr-down {
          0%,30%   { transform:translateY(0);   opacity:1; }
          45%,72%  { transform:translateY(38px); opacity:0.35; }
          88%,100% { transform:translateY(0);   opacity:1; }
        }
        @keyframes sr-ad {
          0%,35%   { opacity:0.45; }
          50%,70%  { opacity:0.2; }
          88%,100% { opacity:0.45; }
        }
        @keyframes sr-blink {
          0%,25%   { opacity:0.3; }
          40%,65%  { opacity:0.85; }
          80%,100% { opacity:0.3; }
        }
      `}</style>
    </div>
  );
}
