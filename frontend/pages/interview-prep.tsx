import { useState } from "react";
import AppLayout from "@/components/ui/AppLayout";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

const TYPE_OPTIONS = ["technical", "behavioral", "hr", "situational", "role-specific"];

export default function InterviewPrep() {
  const [roleTitle, setRoleTitle] = useState("");
  const [seniority, setSeniority] = useState("mid");
  const [types, setTypes] = useState<string[]>(["technical", "behavioral"]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  function toggleType(t: string) {
    setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function generate() {
    if (!roleTitle.trim() || types.length === 0) return;
    setLoading(true);
    try {
      const { data } = await api.post("/api/ai/interview-questions", null, {
        params: { role_title: roleTitle, seniority, question_types: types.join(",") },
      });
      setResult(data);
    } catch (e: any) {
      alert(e?.response?.data?.detail || "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold mb-6">AI Interview Preparation</h1>

      <div className="bg-white rounded-xl border p-5 mb-6">
        <div className="grid md:grid-cols-2 gap-3">
          <input
            className="border rounded-lg px-3 py-2 text-sm"
            placeholder="Target role (e.g. Frontend Developer)"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
          />
          <select className="border rounded-lg px-3 py-2 text-sm" value={seniority} onChange={(e) => setSeniority(e.target.value)}>
            <option value="entry">Entry level</option>
            <option value="mid">Mid level</option>
            <option value="senior">Senior</option>
            <option value="lead">Lead / Manager</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {TYPE_OPTIONS.map((t) => (
            <button
              key={t}
              onClick={() => toggleType(t)}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${types.includes(t) ? "bg-brand-600 text-white border-brand-600" : "text-gray-600 border-gray-300"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <Button className="mt-4" onClick={generate} loading={loading}>Generate Questions</Button>
      </div>

      {result?.questions && (
        <div className="space-y-4">
          {result.questions.map((q: any, i: number) => (
            <div key={i} className="bg-white rounded-xl border p-5">
              <span className="text-xs font-bold uppercase text-brand-600">{q.type}</span>
              <p className="font-semibold mt-1">{q.question}</p>
              <p className="text-sm text-gray-600 mt-2"><span className="font-semibold">Sample answer:</span> {q.sample_answer}</p>
              {q.tip && <p className="text-sm text-gray-500 mt-2"><span className="font-semibold">Tip:</span> {q.tip}</p>}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
