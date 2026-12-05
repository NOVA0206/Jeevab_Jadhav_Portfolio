"use client";

import { useEffect, useState } from "react";

export function CustomCursor({ disabled }: { disabled: boolean }) {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);

  useEffect(() => {
    if (disabled || typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = !!target?.closest("a, button, input, textarea, [role='button']");
      setHoveringInteractive(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [disabled]);

  if (disabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 z-[60] pointer-events-none hidden lg:block transition-transform duration-100 ease-out"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
    >
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-200 ${
          hoveringInteractive
            ? "w-9 h-9 border-accent bg-accent/10"
            : "w-4 h-4 border-fg/40 bg-transparent"
        }`}
      />
    </div>
  );
}
