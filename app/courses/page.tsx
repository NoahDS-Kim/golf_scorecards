export const dynamic = "force-dynamic";
import { supabase } from "@/lib/supabase";
import AddCourseForm from "@/components/AddCourseForm";

async function getData() {
  const [{ data: courses }, { data: rounds }] = await Promise.all([
    supabase.from("courses").select("*").order("name"),
    supabase.from("rounds").select("course_id, played_at"),
  ]);

  const countMap: Record<string, number> = {};
  const lastMap: Record<string, string> = {};
  (rounds || []).forEach((r: { course_id: string | null; played_at: string }) => {
    if (!r.course_id) return;
    countMap[r.course_id] = (countMap[r.course_id] || 0) + 1;
    if (!lastMap[r.course_id] || r.played_at > lastMap[r.course_id]) {
      lastMap[r.course_id] = r.played_at;
    }
  });

  return { courses: courses || [], countMap, lastMap };
}

export default async function CoursesPage() {
  const { courses, countMap, lastMap } = await getData();

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ivory mb-0.5">
            Courses
          </h1>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            {courses.length} courses visited
          </p>
        </div>
        <AddCourseForm />
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 rounded-2xl glass-panel">
          <p className="text-5xl mb-5">⛳</p>
          <p className="text-lg font-bold text-slate-200">No courses registered</p>
          <p className="text-sm mt-2 text-slate-500">
            Courses are added automatically when recording rounds
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {courses.map((c) => {
            const count = countMap[c.id] || 0;
            const last = lastMap[c.id];

            return (
              <div key={c.id} className="rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 glass-panel">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <a
                      href={`https://search.naver.com/search.naver?query=${encodeURIComponent(c.name + " 골프장")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold text-base text-slate-100 hover:text-green-400 transition-colors flex items-center gap-2 flex-wrap"
                    >
                      <span className="truncate">{c.name}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded font-bold shrink-0"
                        style={{
                          background: "rgba(34,197,94,0.12)",
                          color: "#4ade80",
                          border: "1px solid rgba(34,197,94,0.2)",
                        }}
                      >
                        N
                      </span>
                    </a>
                    {c.location && (
                      <p className="text-xs mt-1 font-medium text-slate-500">
                        📍 {c.location}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm flex-wrap">
                  <div
                    className="px-3 py-1.5 rounded-xl"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    <span className="font-semibold text-slate-500 text-xs uppercase tracking-wider mr-1.5">Visited</span>
                    <span className="font-extrabold text-green-400 text-base">{count}x</span>
                  </div>
                  {last && (
                    <div className="font-medium text-slate-500 text-xs">
                      Last:{" "}
                      {new Date(last).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
