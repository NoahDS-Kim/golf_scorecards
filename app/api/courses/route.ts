import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { name, location } = await req.json();
    if (!name?.trim()) {
      return NextResponse.json({ error: "Please enter a course name." }, { status: 400 });
    }

    // Return existing course if name already exists (case-insensitive)
    const { data: existing } = await supabase
      .from("courses")
      .select("*")
      .ilike("name", name.trim())
      .maybeSingle();

    if (existing) return NextResponse.json({ course: existing });

    const naver_url = `https://search.naver.com/search.naver?query=${encodeURIComponent(name.trim() + " 골프장")}`;

    const { data, error } = await supabase
      .from("courses")
      .insert({ name: name.trim(), location: location?.trim() || null, naver_url })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ course: data });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
