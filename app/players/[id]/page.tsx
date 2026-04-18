export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import { calcTop8Average, formatDate } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import ScoreHistoryChart from "@/components/ScoreHistoryChart";

async function getPlayerData(id: string) {
  const [{ data: player }, { data: scores }] = await Promise.all([
    supabase.from("players").select("*").eq("id", id).single(),
    supabase
      .from("round_scores")
      .select(`
        id, hole_scores, total_score,
        rounds (
          id, played_at, par_per_hole,
          courses (id, name, naver_url)
        )
      `)
      .eq("player_id", id)
      .order("created_at", { ascending: false }),
  ]);

  return { player, scores: scores || [] };
}

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { player, scores } = await getPlayerData(id);
  if (!player) notFound();

  const totals = scores.map((s) => s.total_score);
  const top8Avg = calcTop8Average(totals);
  const avg =
    totals.length > 0
      ? Math.round((totals.reduce((a, b) => a + b, 0) / totals.length) * 10) / 10
      : null;
  const best = totals.length > 0 ? Math.min(...totals) : null;
  const worst = totals.length > 0 ? Math.max(...totals) : null;

  let eagles = 0, birdies = 0, pars = 0, bogeys = 0, doubles = 0, triples = 0;
  scores.forEach((s) => {
    s.hole_scores.forEach((score: number | null) => {
      if (score === null || score === undefined) return;
      if (score <= -2) eagles++;
      else if (score === -1) birdies++;
      else if (score === 0) pars++;
      else if (score === 1) bogeys++;
      else if (score === 2) doubles++;
      else triples++;
    });
  });
  const totalHoles = scores.reduce(
    (sum, s) => sum + s.hole_scores.filter((v: number | null) => v !== null && v !== undefined).length,
    0
  );

  const statItems = [
    { label: "TOP8 Avg", value: top8Avg ?? "-", color: "#f59e0b", big: true },
    { label: "Overall Avg", value: avg ?? "-", color: "#ede8d8" },
    { label: "Best", value: best ?? "-", color: "#22c55e" },
    { label: "Worst", value: worst ?? "-", color: "#ef4444" },
    { label: "Rounds", value: totals.length, color: "#ede8d8" },
    { label: "Total Holes", value: totalHoles, color: "#ede8d8" },
  ];

  const holeStats = [
    { label: "Eagle+", count: eagles, color: "#f59e0b" },
    { label: "Birdie", count: birdies, color: "#60a5fa" },
    { label: "Par", count: pars, color: "#4ade80" },
    { label: "Bogey", count: bogeys, color: "#fb923c" },
    { label: "Double", count: doubles, color: "#f87171" },
    { label: "Triple+", count: triples, color: "#475569" },
  ];

  return (
    <div>
      {/* Back */}
      <Link
        href="/players"
        className="text-xs font-bold text-slate-500 hover:text-green-400 mb-4 block transition-colors uppercase tracking-wider"
      >
        ← Players
      </Link>

      {/* Player header */}
      <div className="flex items-center gap-4 mb-6">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-black shrink-0"
          style={{
            background: "rgba(34,197,94,0.15)",
            color: "#4ade80",
            border: "1px solid rgba(34,197,94,0.25)",
          }}
        >
          {player.name[0]}
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ivory">{player.name}</h1>
          <p className="text-sm text-slate-500">{totals.length} rounds played</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {statItems.map((item) => (
          <div
            key={item.label}
            className="rounded-xl p-3 text-center glass-panel"
          >
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              {item.label}
            </div>
            <div
              className={`font-black ${item.big ? "text-2xl" : "text-xl"}`}
              style={{ color: item.color }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Hole result distribution */}
      {totalHoles > 0 && (
        <div className="rounded-2xl p-5 mb-6 glass-panel">
          <h2 className="font-extrabold text-slate-200 mb-4 text-base">Hole Result Distribution</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-4">
            {holeStats.map((hs) => (
              <div key={hs.label} className="text-center">
                <div className="text-xl font-black mb-0.5" style={{ color: hs.color }}>
                  {hs.count}
                </div>
                <div className="text-xs text-slate-500 font-semibold">{hs.label}</div>
                <div className="text-xs text-slate-600">
                  {totalHoles > 0 ? `${Math.round((hs.count / totalHoles) * 100)}%` : ""}
                </div>
              </div>
            ))}
          </div>
          <div className="flex rounded-full overflow-hidden h-2.5">
            {holeStats.map((hs) =>
              hs.count > 0 ? (
                <div
                  key={hs.label}
                  style={{
                    width: `${(hs.count / totalHoles) * 100}%`,
                    backgroundColor: hs.color,
                    opacity: 0.85,
                  }}
                />
              ) : null
            )}
          </div>
        </div>
      )}

      {/* Score history chart */}
      {scores.length >= 2 && (
        <ScoreHistoryChart
          data={scores.map((s: any) => ({
            date: s.rounds?.played_at || "",
            score: s.total_score,
            courseName: s.rounds?.courses?.name || "No Course",
          }))}
          best={best}
        />
      )}

      {/* Round history */}
      <div>
        <h2 className="font-extrabold text-slate-200 text-base mb-4">Round History</h2>
        {scores.length === 0 ? (
          <div className="text-center py-10 rounded-2xl glass-panel">
            <p className="text-slate-500">No round records</p>
          </div>
        ) : (
          <div className="space-y-2">
            {scores.map((s: any) => (
              <Link
                key={s.id}
                href={`/rounds/${s.rounds?.id}`}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl transition-all glass-panel hover:border-white/12 group"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-200 text-sm group-hover:text-green-400 transition-colors truncate">
                    {s.rounds?.courses?.name || "No Course"}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {s.rounds?.played_at ? formatDate(s.rounds.played_at) : ""}
                  </div>
                </div>
                <div
                  className="text-xl font-black shrink-0 ml-3 flex items-center gap-1.5"
                  style={{ color: s.total_score === best ? "#22c55e" : "#ede8d8" }}
                >
                  {s.total_score}
                  {s.total_score === best && (
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded"
                      style={{ background: "rgba(34,197,94,0.15)", color: "#4ade80" }}
                    >
                      BEST
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
