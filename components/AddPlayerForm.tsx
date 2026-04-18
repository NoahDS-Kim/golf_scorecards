"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddPlayerForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAdd() {
    if (!name.trim()) return;
    setLoading(true);
    const res = await fetch("/api/players", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    if (res.ok) {
      setName("");
      setOpen(false);
      router.refresh();
    }
    setLoading(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="shrink-0 px-4 py-2 rounded-full font-bold text-ivory text-sm transition-all bg-green-600 hover:bg-green-500"
      >
        + Add Player
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        placeholder="Name"
        className="glass-input px-3 py-2 rounded-xl text-sm w-28 sm:w-36"
      />
      <button
        onClick={handleAdd}
        disabled={loading}
        className="px-4 py-2 rounded-xl text-sm font-bold text-ivory disabled:opacity-50 bg-green-600 hover:bg-green-500 transition-colors"
      >
        Add
      </button>
      <button
        onClick={() => { setOpen(false); setName(""); }}
        className="px-3 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-300 transition-colors"
      >
        ✕
      </button>
    </div>
  );
}
