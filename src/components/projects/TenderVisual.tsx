"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Animated tender-routing illustration. Illustrative only: synthetic, not app footage. */
const ROUTES = [
  { label: "IT Infrastructure", y: 52 },
  { label: "Cybersecurity", y: 104 },
  { label: "AI & Data", y: 156 },
  { label: "Telecom", y: 208 },
];

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function TenderVisual({ className }: { className?: string }) {
  const [step, setStep] = useState(0);
  const reduce = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setStep((s) => s + 1), 2400);
    return () => clearInterval(id);
  }, [reduce]);

  const active = step % ROUTES.length;
  const route = ROUTES[active];

  return (
    <svg
      viewBox="0 0 480 260"
      preserveAspectRatio="xMidYMid meet"
      style={{
        background:
          "radial-gradient(circle at 50% 50%, rgba(238,111,38,0.22), transparent 55%), linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px) 0 0 / 40px 40px, linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px) 0 0 / 40px 40px, #0a0a0a",
      }}
      className={className}
      role="img"
      aria-label="Animated illustration of a tender email being classified and routed to a team member"
    >
      <defs>
        <linearGradient id="tv-scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ee6f26" stopOpacity="0" />
          <stop offset="1" stopColor="#ee6f26" stopOpacity="0.55" />
        </linearGradient>
        <clipPath id="tv-doc">
          <rect x="196" y="62" width="96" height="136" rx="10" />
        </clipPath>
      </defs>

      {/* Inbox */}
      <rect x="28" y="104" width="72" height="52" rx="8" fill="#151515" stroke="#3a3a3a" />
      <path d="M28 111l36 25 36-25" fill="none" stroke="#ee6f26" strokeWidth="2" />
      <text x="64" y="178" textAnchor="middle" fill="#8a8a8a" fontSize="10" fontFamily="ui-monospace, monospace">
        inbox
      </text>

      {/* Envelope flying into the agent */}
      {!reduce && (
        <g key={`env-${step}`} className="tv-fly">
          <rect x="-11" y="-8" width="22" height="16" rx="2" fill="#ee6f26" />
          <path d="M-11 -7l11 8 11-8" fill="none" stroke="#0a0a0a" strokeWidth="1.5" />
        </g>
      )}
      <path d="M108 130h80" stroke="#3a3a3a" strokeWidth="2" strokeDasharray="4 5" />

      {/* Tender document being read */}
      <rect x="196" y="62" width="96" height="136" rx="10" fill="#151515" stroke="#ee6f26" strokeWidth="2" />
      {[84, 98, 112, 126, 140].map((y, i) => (
        <rect key={y} x="210" y={y} width={[64, 46, 58, 38, 52][i]} height="5" rx="2.5" fill="#3a3a3a" />
      ))}
      {!reduce && (
        <g clipPath="url(#tv-doc)">
          <rect key={`scan-${step}`} className="tv-scan" x="196" y="40" width="96" height="26" fill="url(#tv-scan)" />
        </g>
      )}
      <g key={`chip-${step}`} className={reduce ? undefined : "tv-pop"}>
        <rect x="206" y="160" width="76" height="20" rx="10" fill="#ee6f26" />
        <text x="244" y="174" textAnchor="middle" fill="#0a0a0a" fontSize="9" fontWeight="600" fontFamily="ui-sans-serif, system-ui">
          {route.label}
        </text>
      </g>
      <text x="244" y="218" textAnchor="middle" fill="#8a8a8a" fontSize="10" fontFamily="ui-monospace, monospace">
        AI agent
      </text>

      {/* Routes to category owners */}
      {ROUTES.map((r, i) => {
        const on = i === active;
        const d = `M300 130 C350 130 350 ${r.y} 396 ${r.y}`;
        return (
          <g key={r.label}>
            <path d={d} fill="none" stroke={on ? "#ee6f26" : "#2e2e2e"} strokeWidth="2" style={{ transition: "stroke .4s" }} />
            {on && !reduce && (
              <circle key={`dot-${step}`} r="4" fill="#ffb27a">
                <animateMotion dur="0.9s" begin="0.7s" fill="freeze" path={d} />
              </circle>
            )}
            <circle cx="420" cy={r.y} r="18" fill="#151515" stroke={on ? "#ee6f26" : "#2e2e2e"} strokeWidth="2" style={{ transition: "stroke .4s" }} />
            <circle cx="420" cy={r.y - 5} r="5.5" fill={on ? "#ee6f26" : "#4a4a4a"} style={{ transition: "fill .4s" }} />
            <path d={`M410 ${r.y + 10}a10 8 0 0 1 20 0`} fill={on ? "#ee6f26" : "#4a4a4a"} style={{ transition: "fill .4s" }} />
          </g>
        );
      })}

      {/* Excel questionnaire badge next to the owner */}
      <g key={`xls-${step}`} className={reduce ? undefined : "tv-xls"} transform={`translate(444 ${route.y - 26})`}>
        <rect width="26" height="16" rx="3" fill="#1f7a46" />
        <text x="13" y="11.5" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700" fontFamily="ui-sans-serif, system-ui">
          XLS
        </text>
      </g>
    </svg>
  );
}
