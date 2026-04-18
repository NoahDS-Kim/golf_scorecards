"use client";

import { useSearchParams } from "next/navigation";

const messages: Record<string, { text: string; ok: boolean }> = {
  success: { text: "라운드가 삭제되었습니다.", ok: true },
  error: { text: "삭제 중 오류가 발생했습니다.", ok: false },
};

export default function DeleteToast() {
  const params = useSearchParams();
  const deleted = params.get("deleted");
  if (!deleted || !messages[deleted]) return null;

  const { text, ok } = messages[deleted];

  return (
    <div
      className="mb-5 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2"
      style={{
        background: ok ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
        border: `1px solid ${ok ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`,
        color: ok ? "#4ade80" : "#f87171",
      }}
    >
      {ok ? "✅" : "⚠️"} {text}
    </div>
  );
}
