"use client";

const BARS = [
  { label: "Jan", value: 62, risk: false },
  { label: "Feb", value: 48, risk: false },
  { label: "Mar", value: 71, risk: false },
  { label: "Apr", value: 83, risk: true  },
  { label: "May", value: 55, risk: false },
  { label: "Jun", value: 39, risk: false },
];

const H = 80;

export function HotelAnimation() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center px-8 py-6"
      style={{ color: "var(--sky-fg, #fafafa)" }}
    >
      <div className="relative w-full max-w-[280px]">
        <div className="flex items-end gap-1.5" style={{ height: `${H}px` }}>
          {BARS.map((bar, i) => (
            <div key={bar.label} className="flex-1 flex flex-col items-center">
              <div
                className="w-full relative overflow-hidden"
                style={{
                  height: `${(bar.value / 100) * H}px`,
                  background:
                    "repeating-linear-gradient(to top, currentColor 0 4px, transparent 4px 6px)",
                  opacity: bar.risk ? 0.58 : 0.24,
                  animation: `hb-grow 0.7s steps(5) ${i * 0.08}s both`,
                  transformOrigin: "bottom",
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex gap-1.5 mt-1.5">
          {BARS.map((bar) => (
            <div key={bar.label} className="flex-1 text-center">
              <span
                className="text-[8px] font-mono"
                style={{ opacity: bar.risk ? 0.78 : 0.36 }}
              >
                {bar.label}
              </span>
            </div>
          ))}
        </div>

        <div
          className="mt-3 border px-2.5 py-2 flex items-center gap-2"
          style={{
            borderColor: "var(--sky-border, rgba(255,255,255,0.16))",
            background: "var(--sky-chip, rgba(255,255,255,0.05))",
            animation: "hb-in 0.6s steps(4) 0.7s both",
          }}
        >
          <div
            className="w-2 h-2 shrink-0 bg-current"
            style={{ animation: "hb-blink 1.6s steps(2) infinite" }}
          />
          <span className="text-[9px] font-mono opacity-65">
            April — elevated cancellation risk
          </span>
        </div>
      </div>

      <style>{`
        @keyframes hb-grow  { from { transform:scaleY(0); } to { transform:scaleY(1); } }
        @keyframes hb-in    { from{opacity:0;transform:translateY(6px);} to{opacity:1;transform:translateY(0);} }
        @keyframes hb-blink { 0%,100%{opacity:0.75;} 50%{opacity:0.25;} }
      `}</style>
    </div>
  );
}
