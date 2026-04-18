export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteRoundButton from "@/components/DeleteRoundButton";

async function getRound(id: string) {
  const { data } = await supabase
    .from("rounds")
    .select(`
      *,
      courses (id, name, location, naver_url),
      round_scores (
        id, hole_scores, total_score,
        players (id, name)
      )
    `)
    .eq("id", id)
    .single();
  return data;
}

export default async function RoundDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const round = await getRound(id);
  if (!round) notFound();

  const scores: {
    id: string;
    hole_scores: number[];
    total_score: number;
    players: { id: string; name: string };
  }[] = round.round_scores || [];

  const sorted = [...scores].sort((a, b) => a.total_score - b.total_score);
  const holes = scores[0]?.hole_scores?.length || 18;
  const front = Math.ceil(holes / 2);

  const rankSuffix = ["st", "nd", "rd"];

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/rounds"
          className="text-xs font-bold text-slate-500 hover:text-green-400 mb-3 block transition-colors uppercase tracking-wider"
        >
          ← Rounds
        </Link>
        <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-ivory mb-2 leading-tight">
          {round.courses?.name || "No Course"}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-slate-500">
            {formatDate(round.played_at)}
          </p>
          {round.courses?.name && (
            <a
              href={`https://search.naver.com/search.naver?query=${encodeURIComponent(round.courses.name + " 골프장")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2.5 py-1 rounded-md font-bold transition-colors"
              style={{
                background: "rgba(34,197,94,0.12)",
                color: "#4ade80",
                border: "1px solid rgba(34,197,94,0.2)",
              }}
            >
              Naver →
            </a>
          )}
        </div>
        {round.notes && (
          <p className="text-xs mt-2 font-medium text-slate-500 flex items-center gap-2">
            📝 {round.notes}
          </p>
        )}
      </div>

      {/* Score summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {sorted.map((s, i) => (
          <div
            key={s.id}
            className="rounded-2xl p-4 transition-all glass-panel"
            style={
              i === 0
                ? { border: "1px solid rgba(245,158,11,0.2)", background: "rgba(245,158,11,0.06)" }
                : {}
            }
          >
            <div
              className="text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: i === 0 ? "#f59e0b" : "#475569" }}
            >
              {i === 0 ? "🏆 1st" : `${i + 1}${rankSuffix[i] || "th"}`}
            </div>
            <div className="font-bold text-slate-200 text-sm mb-1 truncate">
              {s.players?.name}
            </div>
            <div
              className="text-2xl sm:text-3xl font-black tracking-tight"
              style={{ color: i === 0 ? "#22c55e" : "#ede8d8" }}
            >
              {s.total_score}
            </div>
          </div>
        ))}
      </div>

      {/* Hole-by-hole table */}
      <div className="rounded-2xl overflow-hidden glass-panel mb-6">
        <div
          className="px-5 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <h2 className="font-extrabold text-slate-200 text-base">Hole-by-Hole Scores</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <th
                  className="text-left px-4 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider sticky left-0 z-10"
                  style={{ background: "rgba(8,12,20,0.9)", minWidth: 80 }}
                >
                  Player
                </th>
                {Array.from({ length: holes }, (_, i) => (
                  <th
                    key={i}
                    className="text-center px-1.5 py-3 font-bold text-slate-500 text-xs"
                    style={{
                      minWidth: 36,
                      borderLeft: i === front ? "1px solid rgba(255,255,255,0.08)" : undefined,
                    }}
                  >
                    {i + 1}
                  </th>
                ))}
                <th
                  className="text-center px-4 py-3 font-bold text-slate-400 text-xs uppercase tracking-wider"
                  style={{
                    borderLeft: "1px solid rgba(255,255,255,0.08)",
                    minWidth: 64,
                    background: "rgba(255,255,255,0.03)",
                  }}
                >
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s, pi) => (
                <tr
                  key={s.id}
                  style={{ borderBottom: pi < sorted.length - 1 ? "1px solid rgba(255,255,255,0.04)" : undefined }}
                >
                  <td
                    className="px-4 py-3 font-bold text-slate-300 sticky left-0 z-10 text-sm"
                    style={{ background: "rgba(8,12,20,0.9)" }}
                  >
                    {s.players?.name}
                  </td>
                  {s.hole_scores.map((score, hi) => (
                    <td
                      key={hi}
                      className="text-center px-1.5 py-3 font-semibold text-slate-300 text-sm"
                      style={{
                        borderLeft: hi === front ? "1px solid rgba(255,255,255,0.08)" : undefined,
                      }}
                    >
                      {score || "-"}
                    </td>
                  ))}
                  <td
                    className="text-center px-4 py-3 font-black text-lg tracking-tight"
                    style={{
                      borderLeft: "1px solid rgba(255,255,255,0.08)",
                      color: pi === 0 ? "#22c55e" : "#ede8d8",
                      background: pi === 0 ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.02)",
                    }}
                  >
                    {s.total_score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        <Link
          href="/rounds"
          className="flex-1 text-center py-3 rounded-full font-bold text-sm text-slate-400 transition-all hover:text-ivory"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          Back to List
        </Link>
        <DeleteRoundButton roundId={id} />
        <Link
          href="/rounds/new"
          className="flex-1 text-center py-3 rounded-full font-bold text-sm text-ivory transition-all bg-green-600 hover:bg-green-500"
        >
          + New Round
        </Link>
      </div>
    </div>
  );
}
