export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import NewRoundForm from "@/components/NewRoundForm";

async function getData() {
  const [{ data: players }, { data: courses }] = await Promise.all([
    supabase.from("players").select("*").order("name"),
    supabase.from("courses").select("*").order("name"),
  ]);
  return { players: players || [], courses: courses || [] };
}

export default async function NewRoundPage() {
  const { players, courses } = await getData();
  return <NewRoundForm players={players} courses={courses} />;
}
