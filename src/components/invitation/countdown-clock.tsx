"use client";

import { memo, useEffect, useState } from "react";

function computeCountdown(target: string) {
  const parsed = new Date(target).getTime();
  if (Number.isNaN(parsed)) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = Math.max(0, parsed - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

interface CountdownClockProps {
  targetIso: string;
  stageDark: string;
  accent: string;
  labels: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

/**
 * Isolated 1-second timer so ticking never re-renders the entire TemplateRenderer tree.
 */
export const CountdownClock = memo(function CountdownClock({
  targetIso,
  stageDark,
  accent,
  labels,
}: CountdownClockProps) {
  const [countdown, setCountdown] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    setCountdown(computeCountdown(targetIso));
    const timer = setInterval(() => {
      setCountdown(computeCountdown(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  const units = [
    { key: "days", label: labels.days, value: countdown?.days ?? 0 },
    { key: "hours", label: labels.hours, value: countdown?.hours ?? 0 },
    { key: "minutes", label: labels.minutes, value: countdown?.minutes ?? 0 },
    { key: "seconds", label: labels.seconds, value: countdown?.seconds ?? 0 },
  ];

  return (
    <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-3.5">
      {units.map((unit) => (
        <div
          key={unit.key}
          className="flex flex-col items-center justify-center rounded-full border py-4 shadow-md"
          style={{
            backgroundColor: stageDark,
            borderColor: `${accent}65`,
            color: "#fff8eb",
          }}
        >
          <span className="font-display text-2xl font-bold tabular-nums leading-none sm:text-3xl">
            {String(unit.value).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[9px] uppercase tracking-[0.2em] opacity-75">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
});
