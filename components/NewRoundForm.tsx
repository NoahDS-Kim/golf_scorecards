"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Player, Course } from "@/types/supabase";

interface OcrResult {
  course_name: string | null;
  played_at: string | null;
  holes_count: number;
  par_per_hole: number[] | null;
  players: { name: string; scores: (number | null)[] }[];
}

interface PlayerScore {
  player_id: string;
  name: string;
  scores: (number | null)[];
}

const panelStyle = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
};

const inputStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#ede8d8",
  outline: "none",
};

export default function NewRoundForm({
  players,
  courses,
}: {
  players: Player[];
  courses: Course[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<"upload" | "edit">("upload");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [courseId, setCourseId] = useState("");
  const [courseName, setCourseName] = useState("");
  const [playedAt, setPlayedAt] = useState(new Date().toISOString().split("T")[0]);
  const [holes, setHoles] = useState(18);
  const [playerScores, setPlayerScores] = useState<PlayerScore[]>([]);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [notes, setNotes] = useState("");
  const [showNewPlayer, setShowNewPlayer] = useState(false);
  const [parPerHole, setParPerHole] = useState<number[] | null>(null);
  const [inlineNewPlayerFor, setInlineNewPlayerFor] = useState<number | null>(null);
  const [inlineNewPlayerName, setInlineNewPlayerName] = useState("");
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseLocation, setNewCourseLocation] = useState("");
  const [localCourses, setLocalCourses] = useState<Course[]>(courses);
  const [localPlayers, setLocalPlayers] = useState<Player[]>(players);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function applyOcrResult(data: OcrResult, holeCount: number) {
    if (data.course_name) setCourseName(data.course_name);
    if (data.played_at) setPlayedAt(data.played_at);
    if (data.par_per_hole) setParPerHole(data.par_per_hole.slice(0, holeCount));

    // Ensure holes state matches the actual detected count
    setHoles(holeCount);

    const mapped: PlayerScore[] = data.players.map((op) => {
      const match = localPlayers.find(
        (p) => p.name.includes(op.name) || op.name.includes(p.name)
      );
      // Truncate to holeCount (drops any accidental padding), then fill nulls if short
      const rawScores = op.scores.length > 0 ? op.scores.slice(0, holeCount) : [];
      const scores: (number | null)[] = [
        ...rawScores,
        ...Array(Math.max(0, holeCount - rawScores.length)).fill(null),
      ];
      return {
        player_id: match?.id || "",
        name: match?.name || op.name,
        scores,
      };
    });
    setPlayerScores(mapped);
    setStep("edit");
  }

  async function handleOcr() {
    if (!imageFile) return;
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("image", imageFile);
      fd.append("holes", String(holes));
      const res = await fetch("/api/ocr", { method: "POST", body: fd });
      const data: OcrResult = await res.json();
      if (!res.ok) throw new Error((data as { error?: string }).error || "OCR failed.");

      applyOcrResult(data, holes);
    } catch (e) {
      setError(e instanceof Error ? e.message : "An error occurred.");
    } finally {
      setLoading(false);
    }
  }

  function skipOcr() {
    const mapped: PlayerScore[] = selectedPlayerIds.map((id) => ({
      player_id: id,
      name: localPlayers.find((p) => p.id === id)?.name || "",
      scores: Array(holes).fill(null),
    }));
    setPlayerScores(mapped);
    setStep("edit");
  }

  function togglePlayer(id: string) {
    setSelectedPlayerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function addNewPlayer() {
    if (!newPlayerName.trim()) return;
    const res = await fetch("/api/players", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newPlayerName.trim() }),
    });
    const data = await res.json();
    if (data.player) {
      setLocalPlayers((prev) => [...prev, data.player]);
      setSelectedPlayerIds((prev) => [...prev, data.player.id]);
      setNewPlayerName("");
      setShowNewPlayer(false);
    }
  }

  async function addNewCourse() {
    if (!newCourseName.trim()) return;
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCourseName.trim(), location: newCourseLocation }),
    });
    const data = await res.json();
    if (data.course) {
      setLocalCourses((prev) => [...prev, data.course]);
      setCourseId(data.course.id);
      setNewCourseName("");
      setNewCourseLocation("");
      setShowNewCourse(false);
    }
  }

  function updateScore(playerIdx: number, holeIdx: number, val: string) {
    const num = val === "" ? null : parseInt(val);
    setPlayerScores((prev) => {
      const next = [...prev];
      next[playerIdx] = {
        ...next[playerIdx],
        scores: next[playerIdx].scores.map((s, i) => (i === holeIdx ? num : s)),
      };
      return next;
    });
  }

  function updatePlayerMapping(playerIdx: number, pid: string) {
    setPlayerScores((prev) => {
      const next = [...prev];
      const p = localPlayers.find((x) => x.id === pid);
      next[playerIdx] = {
        ...next[playerIdx],
        player_id: pid,
        name: p?.name || next[playerIdx].name,
      };
      return next;
    });
  }

  async function registerInlinePlayer(playerIdx: number) {
    if (!inlineNewPlayerName.trim()) return;
    const res = await fetch("/api/players", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: inlineNewPlayerName.trim() }),
    });
    const data = await res.json();
    if (data.player) {
      setLocalPlayers((prev) => [...prev, data.player]);
      setPlayerScores((prev) => {
        const next = [...prev];
        next[playerIdx] = { ...next[playerIdx], player_id: data.player.id, name: data.player.name };
        return next;
      });
      setInlineNewPlayerName("");
      setInlineNewPlayerFor(null);
    }
  }

  function addManualPlayer() {
    setPlayerScores((prev) => [
      ...prev,
      { player_id: "", name: "", scores: Array(holes).fill(null) },
    ]);
  }

  function removePlayer(idx: number) {
    setPlayerScores((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    if (!playedAt) { setError("Please enter a date."); return; }
    if (playerScores.length === 0) { setError("At least 1 player is required."); return; }
    if (playerScores.some((p) => !p.player_id)) { setError("Please select all players."); return; }

    setSaving(true);
    setError("");

    let finalCourseId = courseId;
    if (!finalCourseId && courseName.trim()) {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: courseName.trim() }),
      });
      const data = await res.json();
      if (data.course) finalCourseId = data.course.id;
    }

    const playersPayload = playerScores.map((p) => ({
      player_id: p.player_id,
      hole_scores: p.scores.map((s) => s ?? null),
      total_score: p.scores.reduce<number>((sum, s) => sum + (s ?? 0), 0),
    }));

    const res = await fetch("/api/rounds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        course_id: finalCourseId || null,
        played_at: playedAt,
        notes,
        par_per_hole: parPerHole,
        players: playersPayload,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Save failed.");
      setSaving(false);
      return;
    }
    router.push(`/rounds/${data.round.id}`);
  }

  if (step === "upload") {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ivory mb-6">
          Add New Round
        </h1>

        {/* Upload section */}
        <div className="rounded-2xl p-5 mb-5 glass-panel">
          <h2 className="font-extrabold text-slate-200 mb-4 text-base">Upload Scorecard</h2>
          <div
            className="border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all mb-5"
            style={{
              minHeight: 180,
              borderColor: preview ? "rgba(34,197,94,0.4)" : "rgba(255,255,255,0.12)",
              background: preview ? "rgba(34,197,94,0.05)" : "rgba(255,255,255,0.02)",
            }}
            onClick={() => fileRef.current?.click()}
          >
            {preview ? (
              <img
                src={preview}
                alt="scorecard"
                className="max-h-56 rounded-lg object-contain m-2"
              />
            ) : (
              <>
                <span className="text-4xl mb-3">📷</span>
                <p className="text-slate-500 text-sm font-medium">
                  Click to select scorecard photo
                </p>
              </>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="flex items-center gap-3 mb-5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Holes</label>
            <select
              value={holes}
              onChange={(e) => setHoles(parseInt(e.target.value))}
              className="rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none"
              style={inputStyle}
            >
              <option value={18}>18 Holes</option>
              <option value={9}>9 Holes</option>
            </select>
          </div>

          {error && (
            <p className="text-red-400 text-sm font-medium mb-4 p-3 rounded-xl"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
            >
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleOcr}
              disabled={!imageFile || loading}
              className="flex-1 py-3 rounded-xl font-bold text-ivory transition-all disabled:opacity-40 text-sm"
              style={{ background: "linear-gradient(135deg, #16a34a, #22c55e)" }}
            >
              {loading ? "Analyzing..." : "✨ AI Auto Recognize"}
            </button>
            <button
              onClick={() => { setStep("edit"); skipOcr(); }}
              className="px-5 py-3 rounded-xl font-bold text-sm text-slate-300 transition-all"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              Manual
            </button>
          </div>
        </div>

        {/* Players section */}
        <div className="rounded-2xl p-5 glass-panel">
          <h2 className="font-extrabold text-slate-200 mb-4 text-base">Select Players</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {localPlayers.map((p) => (
              <button
                key={p.id}
                onClick={() => togglePlayer(p.id)}
                className="px-4 py-2 rounded-full text-sm font-bold transition-all"
                style={
                  selectedPlayerIds.includes(p.id)
                    ? { background: "rgba(34,197,94,0.2)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.35)" }
                    : { background: "rgba(255,255,255,0.06)", color: "#94a3b8", border: "1px solid rgba(255,255,255,0.1)" }
                }
              >
                {p.name}
              </button>
            ))}
          </div>
          {showNewPlayer ? (
            <div className="flex gap-2 flex-wrap">
              <input
                autoFocus
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addNewPlayer()}
                placeholder="New player name"
                className="flex-1 min-w-0 px-4 py-2 rounded-xl text-sm font-medium focus:outline-none"
                style={{ ...inputStyle, minWidth: 120 }}
              />
              <button onClick={addNewPlayer}
                className="px-4 py-2 rounded-xl text-sm font-bold text-ivory bg-green-600 hover:bg-green-500 transition-colors">
                Add
              </button>
              <button onClick={() => setShowNewPlayer(false)}
                className="px-3 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-300 transition-colors">
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewPlayer(true)}
              className="text-sm font-bold text-green-500 hover:text-green-400 transition-colors"
            >
              + Add New Player
            </button>
          )}
        </div>
      </div>
    );
  }

  // STEP 2: Edit scores
  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 gap-3">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ivory">Enter Scores</h1>
        <button
          onClick={() => setStep("upload")}
          className="text-xs font-bold text-slate-400 hover:text-ivory transition-colors px-3 py-2 rounded-lg shrink-0"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          ← Retake
        </button>
      </div>

      {/* Round info */}
      <div className="rounded-2xl p-5 mb-5 grid grid-cols-1 sm:grid-cols-2 gap-4 glass-panel">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Course</label>
          {showNewCourse ? (
            <div className="space-y-2">
              <input
                autoFocus
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                placeholder="Course name"
                className="w-full px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none"
                style={inputStyle}
              />
              <input
                value={newCourseLocation}
                onChange={(e) => setNewCourseLocation(e.target.value)}
                placeholder="Location (optional)"
                className="w-full px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none"
                style={inputStyle}
              />
              <div className="flex gap-2">
                <button onClick={addNewCourse}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-ivory bg-green-600 hover:bg-green-500 transition-colors">
                  Add
                </button>
                <button onClick={() => setShowNewCourse(false)}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-300 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 items-center">
              <select
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  const c = localCourses.find((x) => x.id === e.target.value);
                  if (c) setCourseName(c.name);
                }}
                className="flex-1 px-3 py-2.5 rounded-xl text-sm font-semibold focus:outline-none min-w-0"
                style={inputStyle}
              >
                <option value="">Select course</option>
                {localCourses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <button
                onClick={() => setShowNewCourse(true)}
                className="text-xs font-bold text-ivory px-3 py-2.5 rounded-xl shrink-0 transition-colors bg-green-600 hover:bg-green-500"
              >
                + New
              </button>
            </div>
          )}
          {!courseId && courseName && (
            <p className="text-xs mt-2 font-bold px-2.5 py-1.5 rounded-lg inline-block"
              style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.2)" }}
            >
              ✨ OCR: &quot;{courseName}&quot;
            </p>
          )}
        </div>
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Date</label>
          <input
            type="date"
            value={playedAt}
            onChange={(e) => setPlayedAt(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold focus:outline-none"
            style={inputStyle}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Notes (optional)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Weather, fun moments, side bets..."
            className="w-full px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Player score rows */}
      {playerScores.map((ps, pi) => (
        <div key={pi} className="rounded-2xl p-4 mb-4 glass-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              {inlineNewPlayerFor === pi ? (
                <div className="flex items-center gap-2 p-1 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
                >
                  <input
                    autoFocus
                    value={inlineNewPlayerName}
                    onChange={(e) => setInlineNewPlayerName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && registerInlinePlayer(pi)}
                    placeholder="Player name"
                    className="px-3 py-1.5 rounded-lg text-sm w-32 focus:outline-none"
                    style={{ background: "transparent", color: "#ede8d8" }}
                  />
                  <button onClick={() => registerInlinePlayer(pi)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-ivory bg-green-600 hover:bg-green-500 transition-colors">
                    Add
                  </button>
                  <button onClick={() => { setInlineNewPlayerFor(null); setInlineNewPlayerName(""); }}
                    className="text-xs px-2 text-slate-500 hover:text-slate-300 font-bold">
                    ✕
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <select
                    value={ps.player_id}
                    onChange={(e) => updatePlayerMapping(pi, e.target.value)}
                    className="px-3 py-2 rounded-xl text-sm font-bold focus:outline-none"
                    style={inputStyle}
                  >
                    <option value="">Select player</option>
                    {localPlayers.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => { setInlineNewPlayerFor(pi); setInlineNewPlayerName(""); }}
                    className="text-xs font-bold px-3 py-2 rounded-xl transition-colors"
                    style={{ background: "rgba(34,197,94,0.12)", color: "#4ade80", border: "1px solid rgba(34,197,94,0.2)" }}
                  >
                    + New
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500">
                Total:{" "}
                <span className="text-lg font-black text-ivory ml-0.5">
                  {ps.scores.reduce<number>((sum, s) => sum + (s ?? 0), 0)}
                </span>
              </span>
              <button
                onClick={() => removePlayer(pi)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl transition-colors"
                style={{ background: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                Remove
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <table className="text-sm">
              <thead>
                <tr>
                  {Array.from({ length: holes }, (_, i) => (
                    <th key={i} className="text-center pb-1.5 font-bold text-slate-500 text-xs" style={{ minWidth: 40 }}>
                      {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {ps.scores.map((score, hi) => (
                    <td key={hi} className="px-0.5 py-0.5">
                      <input
                        type="number"
                        min={-10}
                        max={15}
                        value={score ?? ""}
                        onChange={(e) => updateScore(pi, hi, e.target.value)}
                        className="w-9 h-9 text-center rounded-lg text-sm font-black focus:outline-none transition-all"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          color: "#ede8d8",
                        }}
                      />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <button
        onClick={addManualPlayer}
        className="w-full py-4 rounded-xl text-sm font-bold mb-5 transition-all text-slate-500 hover:text-slate-300"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "2px dashed rgba(255,255,255,0.1)",
        }}
      >
        + Add Player Row
      </button>

      {error && (
        <p className="text-red-400 text-sm font-medium mb-5 p-4 rounded-xl flex items-center gap-2"
          style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
        >
          ⚠️ {error}
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 rounded-xl font-black text-ivory text-base transition-all disabled:opacity-50"
        style={{ background: "linear-gradient(135deg, #15803d, #22c55e)" }}
      >
        {saving ? "Saving..." : "💾 Save Round"}
      </button>
    </div>
  );
}
