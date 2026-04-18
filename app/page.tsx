export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import { calcTop8Average } from "@/lib/utils";
import type { Player, RoundScore } from "@/types/supabase";
import Link from "next/link";

interface LeaderboardEntry {
  player: Player;
  top8Average: number | null;
  totalRounds: number;
  bestScore: number | null;
}

async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { data: players } = await supabase
    .from("players")
    .select("*")
    .order("name");

  if (!players) return [];

  const { data: scores } = await supabase
    .from("round_scores")
    .select("player_id, total_score");

  const scoreMap: Record<string, number[]> = {};
  (scores || []).forEach((s: Pick<RoundScore, "player_id" | "total_score">) => {
    if (!scoreMap[s.player_id]) scoreMap[s.player_id] = [];
    scoreMap[s.player_id].push(s.total_score);
  });

  const entries: LeaderboardEntry[] = players.map((p) => {
    const ps = scoreMap[p.id] || [];
    return {
      player: p,
      top8Average: calcTop8Average(ps),
      totalRounds: ps.length,
      bestScore: ps.length > 0 ? Math.min(...ps) : null,
    };
  });

  entries.sort((a, b) => {
    if (a.top8Average === null && b.top8Average === null) return 0;
    if (a.top8Average === null) return 1;
    if (b.top8Average === null) return -1;
    return a.top8Average - b.top8Average;
  });

  return entries;
}

const rankColors = ["#f59e0b", "#94a3b8", "#b45309"];
const rankLabels = ["🥇", "🥈", "🥉"];

export default async function LeaderboardPage() {
  const board = await getLeaderboard();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1 text-ivory">
          Leaderboard
        </h1>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
          Ranked by TOP 8 round average
        </p>
      </div>

      {board.length === 0 ? (
        <div className="text-center py-20 rounded-2xl glass-panel">
          <p className="text-5xl mb-5">⛳</p>
          <p className="text-lg mb-2 font-bold text-slate-200">No records yet</p>
          <p className="text-sm mb-8 text-slate-500">Record your first round!</p>
          <Link
            href="/rounds/new"
            className="inline-block text-ivory font-bold px-7 py-3 rounded-full text-sm transition-all bg-green-600 hover:bg-green-500 hover:shadow-lg hover:shadow-green-900/50"
          >
            + Add New Round
          </Link>
        </div>
      ) : (
        <>
          {/* Top 3 highlight cards */}
          {board.filter((e) => e.top8Average !== null).length >= 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {board
                .filter((e) => e.top8Average !== null)
                .slice(0, 3)
                .map((entry, i) => (
                  <Link
                    key={entry.player.id}
                    href={`/players/${entry.player.id}`}
                    className="block rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 glass-panel group"
                    style={
                      i === 0
                        ? { border: "1px solid rgba(245,158,11,0.25)", background: "rgba(245,158,11,0.06)" }
                        : {}
                    }
                  >
                    <div className="text-3xl mb-2">{rankLabels[i]}</div>
                    <div className="font-extrabold text-lg mb-0.5 text-slate-100 group-hover:text-green-400 transition-colors">
                      {entry.player.name}
                    </div>
                    <div
                      className="text-3xl font-black mb-3 tracking-tight"
                      style={{ color: rankColors[i] }}
                    >
                      {entry.top8Average}
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                      <span>{entry.totalRounds} rounds</span>
                      <span>Best {entry.bestScore}</span>
                    </div>
                  </Link>
                ))}
            </div>
          )}

          {/* Full leaderboard table */}
          <div className="rounded-2xl overflow-hidden glass-panel">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                    {["Rank", "Name", "TOP8 Avg", "Rounds", "Best"].map((h, hi) => (
                      <th
                        key={h}
                        className={`px-4 sm:px-6 py-4 text-xs font-bold uppercase tracking-widest text-slate-500 ${
                          hi > 1 ? "text-right" : "text-left"
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {board.map((entry, i) => (
                    <tr
                      key={entry.player.id}
                      className="transition-colors group"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                    >
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <span
                          className="font-extrabold text-base"
                          style={{
                            color:
                              i < 3 && entry.top8Average !== null
                                ? rankColors[i]
                                : "#334155",
                          }}
                        >
                          {i < 3 && entry.top8Average !== null ? rankLabels[i] : i + 1}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/players/${entry.player.id}`}
                          className="font-bold text-slate-200 group-hover:text-green-400 transition-colors"
                        >
                          {entry.player.name}
                        </Link>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right whitespace-nowrap font-black text-xl text-ivory tracking-tight">
                        {entry.top8Average ?? (
                          <span className="text-sm font-medium text-slate-600">-</span>
                        )}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right whitespace-nowrap font-medium text-slate-500 text-sm">
                        {entry.totalRounds}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right whitespace-nowrap font-bold text-slate-400">
                        {entry.bestScore ?? "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
