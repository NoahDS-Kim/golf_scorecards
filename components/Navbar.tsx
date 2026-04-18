"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import ViewToggle from "./ViewToggle";

const links = [
  { href: "/", label: "Leaderboard" },
  { href: "/rounds", label: "Rounds" },
  { href: "/rounds/new", label: "+ New Round" },
  { href: "/players", label: "Players" },
  { href: "/courses", label: "Courses" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav
      className="sticky top-0 z-50"
      style={{
        background: "rgba(8,12,20,0.85)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Row 1: Logo + ViewToggle */}
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-12">
        <Link
          href="/"
          className="flex items-center gap-2 font-extrabold text-base text-ivory hover:text-green-400 transition-colors"
        >
          <span className="text-green-500">⛳</span>
          <span>Golf Scorecards</span>
        </Link>
        <ViewToggle />
      </div>

      {/* Row 2: Navigation links (horizontally scrollable on mobile) */}
      <div
        className="max-w-5xl mx-auto px-3 overflow-x-auto"
        style={{ scrollbarWidth: "none" }}
      >
        <div className="flex items-center gap-1 h-10 w-max min-w-full">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-200",
                link.href === "/rounds/new"
                  ? "text-ivory bg-green-600 hover:bg-green-500"
                  : "text-slate-400 hover:text-ivory hover:bg-white/8",
                pathname === link.href && link.href !== "/rounds/new"
                  ? "bg-white/10 text-ivory"
                  : ""
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
