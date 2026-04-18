"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function DeleteRoundButton({ roundId }: { roundId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function openModal() {
    setPin("");
    setStatus("idle");
    setErrorMsg("");
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function closeModal() {
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch(`/api/rounds/${roundId}/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/rounds?deleted=success");
      } else {
        setErrorMsg(data?.error || "오류가 발생했습니다.");
        setStatus("error");
        setPin("");
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    } catch {
      setErrorMsg("네트워크 오류가 발생했습니다.");
      setStatus("error");
      setPin("");
    }
  }

  return (
    <>
      <button
        onClick={openModal}
        className="flex-1 py-3 rounded-full font-bold text-sm transition-all"
        style={{
          background: "rgba(239,68,68,0.1)",
          color: "#f87171",
          border: "1px solid rgba(239,68,68,0.2)",
        }}
      >
        🗑️ Delete Round
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6"
            style={{
              background: "#0d1424",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <h2 className="text-base font-extrabold text-ivory mb-1">라운드 삭제</h2>
            <p className="text-xs text-slate-400 mb-5">
              삭제하려면 관리자 PIN을 입력하세요. 삭제된 기록은 복구할 수 없습니다.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                ref={inputRef}
                type="password"
                inputMode="numeric"
                placeholder="PIN 입력"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                disabled={status === "loading"}
                className="w-full px-4 py-3 rounded-xl text-sm font-semibold text-center tracking-widest text-ivory placeholder:text-slate-600 outline-none disabled:opacity-50"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: errorMsg
                    ? "1px solid rgba(239,68,68,0.5)"
                    : "1px solid rgba(255,255,255,0.1)",
                }}
              />

              {errorMsg && (
                <p className="text-xs text-red-400 text-center">{errorMsg}</p>
              )}

              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={status === "loading"}
                  className="flex-1 py-3 rounded-full font-bold text-sm text-slate-400 transition-all disabled:opacity-50"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={status === "loading" || pin.length === 0}
                  className="flex-1 py-3 rounded-full font-bold text-sm transition-all disabled:opacity-40"
                  style={{
                    background: "rgba(239,68,68,0.15)",
                    color: "#f87171",
                    border: "1px solid rgba(239,68,68,0.3)",
                  }}
                >
                  {status === "loading" ? "삭제 중..." : "🗑️ 삭제 확인"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
