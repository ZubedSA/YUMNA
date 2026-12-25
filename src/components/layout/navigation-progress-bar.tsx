"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimers() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (finishRef.current) {
      clearTimeout(finishRef.current);
      finishRef.current = null;
    }
    if (safetyRef.current) {
      clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
  }

  function startBar() {
    clearTimers();
    setVisible(true);
    setProgress(16);

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 45 ? 10 : prev < 70 ? 5 : 2;
        return Math.min(88, prev + step);
      });
    }, 180);

    safetyRef.current = setTimeout(() => {
      clearTimers();
      setProgress(100);
      finishRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    }, 9000);
  }

  function completeBar() {
    clearTimers();
    setVisible((wasVisible) => {
      if (!wasVisible) return false;
      setProgress(100);
      finishRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
      return true;
    });
  }

  // Finish loading bar when route actually changes
  useEffect(() => {
    completeBar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  // Listen to internal link clicks across the entire app
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        !anchor.href
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currentKey =
          window.location.pathname + window.location.search;
        const nextKey = nextUrl.pathname + nextUrl.search;
        if (nextKey === currentKey) return;
        startBar();
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#9a7330] via-[#e6c88b] to-[#c59b52] shadow-[0_0_12px_rgba(230,200,139,0.85)] transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress >= 100 ? 0.65 : 1,
        }}
      />
    </div>
  );
}
