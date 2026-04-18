export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Suspense } from "react";
import DeleteToast from "@/components/DeleteToast";

async function getRounds() {
  const { data } = await supabase
    .from("rounds")
    .select(`
      *,
      courses (id, name, naver_url),
      round_scores (
        total_score,
        players (id, name)
      )
    `)
    .order("played_at", { ascending: false });
  return data || [];
}

export default async function RoundsPage() {
  const rounds = await getRounds();

  return (
    <div>
      <Suspense fallback={null}>
        <DeleteToast />
      </Suspense>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ivory mb-0.5">
            Rounds
          </h1>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            {rounds.length} rounds total
          </p>
        </div>
        <Link
          href="/rounds/new"
          className="shrink-0 px-4 py-2 rounded-full font-bold text-ivory text-sm transition-all bg-green-600 hover:bg-green-500 hover:shadow-lg hover:shadow-green-900/50"
        >
          + New Round
        </Link>
      </div>

      {rounds.length === 0 ? (
        <div className="text-center py-20 rounded-2xl glass-panel">
          <p className="text-5xl mb-5">📋</p>
          <p className="text-lg mb-2 font-bold text-slate-200">No rounds recorded yet</p>
          <p className="text-sm mb-8 text-slate-500">Be the first to record a score</p>
          <Link
            href="/rounds/new"
            className="inline-block text-ivory font-bold px-7 py-3 rounded-full text-sm transition-all bg-green-600 hover:bg-green-500"
          >
            Record First Round
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rounds.map((round: any) => {
            const scores: { total_score: number; players: { id: string; name: string } }[] =
              round.round_scores || [];
            const sorted = [...scores].sort((a, b) => a.total_score - b.total_score);
            const winner = sorted[0];

            return (
              <Link
                key={round.id}
                href={`/rounds/${round.id}`}
                className="block rounded-2xl p-4 sm:p-5 transition-all duration-300 hover:border-white/15 glass-panel group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-extrabold text-base sm:text-lg text-slate-100 group-hover:text-green-400 transition-colors">
                        {round.courses?.name || "No Course"}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-500 mb-3">
                      {formatDate(round.played_at)}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {sorted.map((s, i) => (
                        <span
                          key={s.players?.id}
                          className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold"
                          style={{
                            background:
                              i === 0
                                ? "rgba(245,158,11,0.15)"
                                : "rgba(255,255,255,0.06)",
                            color: i === 0 ? "#f59e0b" : "#94a3b8",
                            border: `1px solid ${i === 0 ? "rgba(245,158,11,0.25)" : "rgba(255,255,255,0.08)"}`,
                          }}
                        >
                          {i === 0 && "🏆 "}
                          {s.players?.name}
                          <span className="font-black ml-0.5" style={{ color: i === 0 ? "#fbbf24" : "#ede8d8" }}>
                            {s.total_score}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl sm:text-3xl font-black text-green-400 tracking-tight">
                      {winner?.total_score}
                    </div>
                    <div className="text-xs font-semibold text-slate-600">
                      {scores.length}p
                    </div>
                  </div>
                </div>
                {round.notes && (
                  <p className="mt-3 pt-3 text-xs font-medium text-slate-500 flex items-center gap-1.5"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    📝 {round.notes}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
