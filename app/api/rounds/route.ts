import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { course_id, played_at, notes, par_per_hole, players } = body;
    // players: [{ player_id, hole_scores, total_score }]

    // Create round (photo is never stored — only text data is saved)
    const { data: round, error: roundErr } = await supabase
      .from("rounds")
      .insert({ course_id, played_at, notes, par_per_hole: par_per_hole || null })
      .select()
      .single();

    if (roundErr || !round) {
      return NextResponse.json({ error: roundErr?.message }, { status: 500 });
    }

    // Insert scores
    if (players && players.length > 0) {
      const scoreRows = players.map((p: { player_id: string; hole_scores: number[]; total_score: number }) => ({
        round_id: round.id,
        player_id: p.player_id,
        hole_scores: p.hole_scores,
        total_score: p.total_score,
      }));

      const { error: scoresErr } = await supabase
        .from("round_scores")
        .insert(scoreRows);

      if (scoresErr) {
        return NextResponse.json({ error: scoresErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({ round });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
