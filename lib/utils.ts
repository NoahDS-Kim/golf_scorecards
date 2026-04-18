import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function scoreLabel(score: number, par: number) {
  const diff = score - par;
  if (diff <= -2) return { label: "Eagle", color: "text-yellow-500" };
  if (diff === -1) return { label: "Birdie", color: "text-blue-500" };
  if (diff === 0) return { label: "Par", color: "text-green-500" };
  if (diff === 1) return { label: "Bogey", color: "text-orange-400" };
  if (diff === 2) return { label: "Double", color: "text-red-500" };
  return { label: `+${diff}`, color: "text-red-700" };
}

export function calcTop8Average(scores: number[]): number | null {
  if (scores.length === 0) return null;
  const sorted = [...scores].sort((a, b) => a - b);
  const top = sorted.slice(0, 8);
  return Math.round((top.reduce((s, v) => s + v, 0) / top.length) * 10) / 10;
}

export function getNaverGolfUrl(courseName: string): string {
  const encoded = encodeURIComponent(courseName + " 골프장");
  return `https://search.naver.com/search.naver?query=${encoded}`;
}
