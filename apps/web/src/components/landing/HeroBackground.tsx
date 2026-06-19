"use client";

import { soc } from "@/components/landing/SocTheme";

/** Dark SOC NOC-style background: grid, scan line, node pulses */
export function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(165deg, ${soc.navy} 0%, #0f172a 45%, ${soc.navyLight} 100%)`,
        }}
      />
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: `
            linear-gradient(${soc.grid} 1px, transparent 1px),
            linear-gradient(90deg, ${soc.grid} 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />
      {/* Radial glows */}
      <div
        className="absolute -left-1/4 top-0 h-[70%] w-[70%] animate-gradient-shift rounded-full opacity-40 blur-3xl"
        style={{ background: `radial-gradient(circle, ${soc.orangeGlow} 0%, transparent 65%)` }}
      />
      <div
        className="absolute -right-1/4 bottom-0 h-[50%] w-[50%] rounded-full opacity-25 blur-3xl"
        style={{ background: `radial-gradient(circle, rgba(34,211,238,0.15) 0%, transparent 70%)` }}
      />
      {/* Scan line */}
      <div
        className="absolute inset-x-0 top-0 h-px animate-scan opacity-30"
        style={{ background: `linear-gradient(90deg, transparent, ${soc.cyan}, transparent)` }}
      />
      {/* Network nodes */}
      {[
        { x: "12%", y: "22%", delay: "0s" },
        { x: "78%", y: "18%", delay: "1.2s" },
        { x: "88%", y: "62%", delay: "0.6s" },
        { x: "22%", y: "72%", delay: "1.8s" },
      ].map((node) => (
        <span
          key={`${node.x}-${node.y}`}
          className="absolute h-1.5 w-1.5 animate-pulse-soft rounded-full"
          style={{
            left: node.x,
            top: node.y,
            background: soc.orange,
            boxShadow: `0 0 12px ${soc.orangeGlow}`,
            animationDelay: node.delay,
          }}
        />
      ))}
    </div>
  );
}
