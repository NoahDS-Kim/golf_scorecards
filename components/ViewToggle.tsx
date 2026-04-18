"use client";

import { useState, useEffect } from "react";

export default function ViewToggle() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("viewMode");
    if (saved === "mobile") {
      setIsMobile(true);
      document.documentElement.classList.add("mobile-view");
    }
  }, []);

  function toggle() {
    const next = !isMobile;
    setIsMobile(next);
    if (next) {
      document.documentElement.classList.add("mobile-view");
      localStorage.setItem("viewMode", "mobile");
    } else {
      document.documentElement.classList.remove("mobile-view");
      localStorage.setItem("viewMode", "pc");
    }
  }

  return (
    <button
      onClick={toggle}
      title={isMobile ? "Switch to PC view" : "Switch to Mobile view"}
      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
      style={{
        background: isMobile
          ? "rgba(34,197,94,0.15)"
          : "rgba(255,255,255,0.06)",
        color: isMobile ? "#4ade80" : "#64748b",
        border: `1px solid ${isMobile ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.1)"}`,
      }}
    >
      {isMobile ? "📱" : "💻"}
    </button>
  );
}
