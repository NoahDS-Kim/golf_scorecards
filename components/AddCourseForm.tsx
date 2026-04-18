"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddCourseForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleAdd() {
    if (!name.trim()) return;
    setLoading(true);
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), location }),
    });
    if (res.ok) {
      setName("");
      setLocation("");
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
        + Add Course
      </button>
    );
  }

  return (
    <div
      className="flex flex-col gap-2 p-4 rounded-2xl"
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Course name *"
        className="glass-input px-3 py-2 rounded-xl text-sm"
      />
      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        placeholder="Location (optional)"
        className="glass-input px-3 py-2 rounded-xl text-sm"
      />
      <div className="flex gap-2">
        <button
          onClick={handleAdd}
          disabled={loading}
          className="flex-1 py-2 rounded-xl text-sm font-bold text-ivory disabled:opacity-50 bg-green-600 hover:bg-green-500 transition-colors"
        >
          Add
        </button>
        <button
          onClick={() => { setOpen(false); setName(""); setLocation(""); }}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
