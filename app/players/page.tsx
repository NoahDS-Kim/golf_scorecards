export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import AddPlayerForm from "@/components/AddPlayerForm";

async function getData() {
  const [{ data: players }, { data: scores }] = await Promise.all([
    supabase.from("players").select("*").order("name"),
    supabase.from("round_scores").select("player_id, total_score"),
  ]);

  const scoreMap: Record<string, number[]> = {};
  (scores || []).forEach((s: { player_id: string; total_score: number }) => {
    if (!scoreMap[s.player_id]) scoreMap[s.player_id] = [];
    scoreMap[s.player_id].push(s.total_score);
  });

  return { players: players || [], scoreMap };
}

export default async function PlayersPage() {
  const { players, scoreMap } = await getData();

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ivory mb-0.5">
            Players
          </h1>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            {players.length} players total
          </p>
        </div>
        <AddPlayerForm />
      </div>

      {players.length === 0 ? (
        <div className="text-center py-20 rounded-2xl glass-panel">
          <p className="text-5xl mb-5">👤</p>
          <p className="text-lg font-bold text-slate-200">No players registered</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((p) => {
            const ps = scoreMap[p.id] || [];
            const avg =
              ps.length > 0
                ? Math.round((ps.reduce((a, b) => a + b, 0) / ps.length) * 10) / 10
                : null;
            const best = ps.length > 0 ? Math.min(...ps) : null;

            return (
              <Link
                key={p.id}
                href={`/players/${p.id}`}
                className="block rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 glass-panel group"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center font-black text-lg shrink-0"
                    style={{
                      background: "rgba(34,197,94,0.15)",
                      color: "#4ade80",
                      border: "1px solid rgba(34,197,94,0.2)",
                    }}
                  >
                    {p.name[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-base text-slate-100 group-hover:text-green-400 transition-colors truncate">
                      {p.name}
                    </div>
                    <div className="text-xs font-medium text-slate-500">
                      {ps.length} rounds
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div
                    className="rounded-xl p-3"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                  >
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Avg
                    </div>
                    <div className="font-extrabold text-xl text-slate-200">
                      {avg ?? "-"}
                    </div>
                  </div>
                  <div
                    className="rounded-xl p-3"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                  >
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Best
                    </div>
                    <div className="font-extrabold text-xl text-green-400">
                      {best ?? "-"}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
