import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { pin } = await req.json();

  const correctPin = process.env.ADMIN_DELETE_PIN;
  if (!correctPin || pin !== correctPin) {
    return NextResponse.json({ error: "PIN이 올바르지 않습니다." }, { status: 401 });
  }

  const { error } = await supabase.from("rounds").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
