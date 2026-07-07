import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import AppLayout from "@/components/ui/AppLayout";
import Button from "@/components/ui/Button";
import TemplateRenderer from "@/components/templates/TemplateRenderer";
import { api } from "@/lib/api";
import { ResumeData, TEMPLATES, emptyResumeData } from "@/lib/types";
import { getResume, updateResume } from "@/lib/resumeStore";

type Tab = "edit" | "template" | "ats" | "match" | "cover";

export default function Builder() {
  const router = useRouter();
  const { id } = router.query as { id: string };

  const [title, setTitle] = useState("Untitled Resume");
  const [template, setTemplate] = useState("modern-1");
  const [data, setData] = useState<ResumeData>(emptyResumeData());
  const [tab, setTab] = useState<Tab>("edit");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    const r = getResume(id);
    if (!r) {
      setNotFound(true);
      return;
    }
    setTitle(r.title);
    setTemplate(r.template);
    setData({ ...emptyResumeData(), ...r.data });
    setLoaded(true);
  }, [id]);

  const save = useCallback(() => {
    if (!id) return;
    setSaving(true);
    updateResume(id, { title, template, data });
    setTimeout(() => setSaving(false), 300);
  }, [id, title, template, data]);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(save, 600); // autosave, debounced
    return () => clearTimeout(t);
  }, [title, template, data, loaded, save]);

  function update<K extends keyof ResumeData>(key: K, value: ResumeData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  if (notFound) {
    return (
      <AppLayout>
        <p className="text-gray-500">
          Resume not found in this browser. <a className="text-brand-600 font-semibold" href="/dashboard">Back to dashboard</a>
        </p>
      </AppLayout>
    );
  }

  if (!loaded) {
    return <AppLayout><p className="text-gray-500">Loading resume…</p></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-4 no-print">
        <input
          className="text-xl font-bold bg-transparent border-b border-transparent hover:border-gray-300 focus:border-brand-500 outline-none"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="flex gap-2 items-center">
          <span className="text-xs text-gray-400">{saving ? "Saving…" : "Saved"}</span>
          <Button variant="secondary" onClick={() => window.print()}>Export PDF</Button>
          <Button variant="ghost" onClick={() => router.push("/dashboard")}>Back</Button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 no-print border-b">
        {(["edit", "template", "ats", "match", "cover"] as Tab[]).map((t) => (
          <button
            key={t}
            className={`px-4 py-2 text-sm font-semibold capitalize ${tab === t ? "border-b-2 border-brand-600 text-brand-700" : "text-gray-500"}`}
            onClick={() => setTab(t)}
          >
            {t === "ats" ? "ATS Score" : t === "match" ? "Job Match" : t === "cover" ? "Cover Letter" : t}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="no-print">
          {tab === "edit" && <EditForm data={data} update={update} />}
          {tab === "template" && <TemplatePicker template={template} setTemplate={setTemplate} />}
          {tab === "ats" && <AtsChecker resumeId={id} data={data} />}
          {tab === "match" && <JobMatcher data={data} />}
          {tab === "cover" && <CoverLetter data={data} />}
        </div>
        <div className="hidden lg:block">
          <TemplateRenderer templateId={template} data={data} />
        </div>
      </div>

      <div className="lg:hidden mt-8 print-page">
        <TemplateRenderer templateId={template} data={data} />
      </div>
    </AppLayout>
  );
}

// ---------------- Sub-components ----------------

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <label className="text-xs font-semibold text-gray-600 uppercase">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full border rounded-lg px-3 py-2 text-sm mt-1";

function EditForm({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  const [genLoading, setGenLoading] = useState(false);

  async function generateSummary() {
    setGenLoading(true);
    try {
      const { data: res } = await api.post("/api/ai/summary", {
        role_title: data.personal_info.title || "Professional",
        years_experience: "",
        key_skills: data.skills.technical.join(", "),
        tone: "professional",
      });
      update("summary", res.summary);
    } catch (e: any) {
      alert(e?.response?.data?.detail || "AI generation failed");
    } finally {
      setGenLoading(false);
    }
  }

  async function rewriteBullet(expIdx: number, bulletIdx: number) {
    const exp = data.experience[expIdx];
    const original = exp.bullets[bulletIdx];
    try {
      const { data: res } = await api.post("/api/ai/rewrite", { text: original, context: exp.title });
      const newExp = [...data.experience];
      newExp[expIdx].bullets[bulletIdx] = res.text;
      update("experience", newExp);
    } catch (e: any) {
      alert(e?.response?.data?.detail || "AI rewrite failed");
    }
  }

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="font-bold mb-3">Personal Info</h2>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Full name">
          <input className={inputCls} value={data.personal_info.full_name}
            onChange={(e) => update("personal_info", { ...data.personal_info, full_name: e.target.value })} />
        </Field>
        <Field label="Target title">
          <input className={inputCls} value={data.personal_info.title}
            onChange={(e) => update("personal_info", { ...data.personal_info, title: e.target.value })} />
        </Field>
        <Field label="Email">
          <input className={inputCls} value={data.personal_info.email}
            onChange={(e) => update("personal_info", { ...data.personal_info, email: e.target.value })} />
        </Field>
        <Field label="Phone">
          <input className={inputCls} value={data.personal_info.phone}
            onChange={(e) => update("personal_info", { ...data.personal_info, phone: e.target.value })} />
        </Field>
        <Field label="Location">
          <input className={inputCls} value={data.personal_info.location}
            onChange={(e) => update("personal_info", { ...data.personal_info, location: e.target.value })} />
        </Field>
      </div>

      <div className="flex justify-between items-center mt-4">
        <h2 className="font-bold">Professional Summary</h2>
        <Button variant="secondary" onClick={generateSummary} loading={genLoading}>✨ AI Generate</Button>
      </div>
      <textarea className={inputCls} rows={4} value={data.summary} onChange={(e) => update("summary", e.target.value)} />

      <div className="flex justify-between items-center mt-6 mb-2">
        <h2 className="font-bold">Work Experience</h2>
        <Button variant="ghost" onClick={() => update("experience", [...data.experience, { title: "", company: "", location: "", start_date: "", end_date: "", bullets: [""] }])}>+ Add</Button>
      </div>
      {data.experience.map((exp, i) => (
        <div key={i} className="border rounded-lg p-3 mb-3">
          <div className="grid grid-cols-2 gap-2">
            <input className={inputCls} placeholder="Job title" value={exp.title}
              onChange={(e) => { const n = [...data.experience]; n[i].title = e.target.value; update("experience", n); }} />
            <input className={inputCls} placeholder="Company" value={exp.company}
              onChange={(e) => { const n = [...data.experience]; n[i].company = e.target.value; update("experience", n); }} />
            <input className={inputCls} placeholder="Start date" value={exp.start_date}
              onChange={(e) => { const n = [...data.experience]; n[i].start_date = e.target.value; update("experience", n); }} />
            <input className={inputCls} placeholder="End date" value={exp.end_date}
              onChange={(e) => { const n = [...data.experience]; n[i].end_date = e.target.value; update("experience", n); }} />
          </div>
          {exp.bullets.map((b, j) => (
            <div key={j} className="flex gap-2 mt-2">
              <input className={inputCls} placeholder="Achievement / responsibility" value={b}
                onChange={(e) => { const n = [...data.experience]; n[i].bullets[j] = e.target.value; update("experience", n); }} />
              <Button variant="ghost" onClick={() => rewriteBullet(i, j)}>✨</Button>
            </div>
          ))}
          <div className="flex gap-2 mt-2">
            <Button variant="ghost" onClick={() => { const n = [...data.experience]; n[i].bullets.push(""); update("experience", n); }}>+ bullet</Button>
            <Button variant="ghost" onClick={() => update("experience", data.experience.filter((_, idx) => idx !== i))}>Remove role</Button>
          </div>
        </div>
      ))}

      <div className="flex justify-between items-center mt-6 mb-2">
        <h2 className="font-bold">Education</h2>
        <Button variant="ghost" onClick={() => update("education", [...data.education, { degree: "", institution: "", location: "", start_date: "", end_date: "" }])}>+ Add</Button>
      </div>
      {data.education.map((ed, i) => (
        <div key={i} className="grid grid-cols-2 gap-2 border rounded-lg p-3 mb-2">
          <input className={inputCls} placeholder="Degree" value={ed.degree}
            onChange={(e) => { const n = [...data.education]; n[i].degree = e.target.value; update("education", n); }} />
          <input className={inputCls} placeholder="Institution" value={ed.institution}
            onChange={(e) => { const n = [...data.education]; n[i].institution = e.target.value; update("education", n); }} />
        </div>
      ))}

      <div className="mt-6">
        <h2 className="font-bold mb-2">Skills</h2>
        <Field label="Technical skills (comma separated)">
          <input className={inputCls} value={data.skills.technical.join(", ")}
            onChange={(e) => update("skills", { ...data.skills, technical: e.target.value.split(",").map((s) => s.trim()) })} />
        </Field>
        <Field label="Soft skills (comma separated)">
          <input className={inputCls} value={data.skills.soft.join(", ")}
            onChange={(e) => update("skills", { ...data.skills, soft: e.target.value.split(",").map((s) => s.trim()) })} />
        </Field>
      </div>
    </div>
  );
}

function TemplatePicker({ template, setTemplate }: { template: string; setTemplate: (t: string) => void }) {
  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="font-bold mb-4">Choose a Template</h2>
      <div className="grid grid-cols-2 gap-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => setTemplate(t.id)}
            className={`text-left border rounded-lg p-3 ${template === t.id ? "border-brand-600 ring-2 ring-brand-200" : "border-gray-200"}`}
          >
            <p className="font-semibold text-sm">{t.name}</p>
            <p className="text-xs text-gray-500">{t.category}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function AtsChecker({ resumeId, data }: { resumeId: string; data: ResumeData }) {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    try {
      const { data: res } = await api.post("/api/ai/ats-score", { resume_data: data });
      setResult(res);
      if (resumeId && typeof res.score === "number") {
        updateResume(resumeId, { ats_score: res.score });
      }
    } catch (e: any) {
      alert(e?.response?.data?.detail || "ATS check failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl border p-5">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold">ATS Score Checker</h2>
        <Button onClick={run} loading={loading}>Run Check</Button>
      </div>
      {result && (
        <div>
          <p className="text-4xl font-bold text-brand-700">{result.score}<span className="text-lg text-gray-400">/100</span></p>
          <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
            {Object.entries(result.breakdown || {}).map(([k, v]: any) => (
              <div key={k} className="flex justify-between border-b py-1"><span className="capitalize">{k.replace("_", " ")}</span><span>{v}</span></div>
            ))}
          </div>
          {result.missing_sections?.length > 0 && (
            <p className="text-sm mt-4"><span className="font-semibold">Missing sections:</span> {result.missing_sections.join(", ")}</p>
          )}
          <ul className="list-disc ml-4 text-sm mt-3 space-y-1">
            {result.suggestions?.map((s: string, i: number) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

function JobMatcher({ data }: { data: ResumeData }) {
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    if (!jd.trim()) return;
    setLoading(true);
    try {
      const { data: res } = await api.post("/api/ai/job-match", { resume_data: data, job_description: jd });
      setResult(res);
    } catch (e: any) {
      alert(e?.response?.data?.detail || "Job match failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="font-bold mb-3">Job Description Analyzer</h2>
      <textarea className={inputCls} rows={6} placeholder="Paste the job description here…" value={jd} onChange={(e) => setJd(e.target.value)} />
      <Button className="mt-3" onClick={run} loading={loading}>Analyze Match</Button>

      {result && (
        <div className="mt-5">
          <p className="text-4xl font-bold text-brand-700">{result.match_percentage}<span className="text-lg text-gray-400">%</span> match</p>
          <p className="text-sm font-semibold mt-3">Missing keywords</p>
          <p className="text-sm text-gray-600">{result.missing_keywords?.join(", ")}</p>
          <p className="text-sm font-semibold mt-3">Recommended skills to add</p>
          <p className="text-sm text-gray-600">{result.recommended_skills_to_add?.join(", ")}</p>
          <p className="text-sm font-semibold mt-3">Strengths</p>
          <ul className="list-disc ml-4 text-sm text-gray-600">{result.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul>
          <p className="text-sm font-semibold mt-3">Tailoring suggestions</p>
          <ul className="list-disc ml-4 text-sm text-gray-600">{result.tailoring_suggestions?.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function CoverLetter({ data }: { data: ResumeData }) {
  const [form, setForm] = useState({ job_title: "", company_name: "", hiring_manager: "", tone: "professional", extra_notes: "" });
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const { data: res } = await api.post("/api/ai/cover-letter", { resume_data: data, ...form });
      setLetter(res.cover_letter);
    } catch (e: any) {
      alert(e?.response?.data?.detail || "Cover letter generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl border p-5">
      <h2 className="font-bold mb-3">AI Cover Letter Generator</h2>
      <div className="grid grid-cols-2 gap-3">
        <input className={inputCls} placeholder="Job title" value={form.job_title} onChange={(e) => setForm({ ...form, job_title: e.target.value })} />
        <input className={inputCls} placeholder="Company name" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
        <input className={inputCls} placeholder="Hiring manager (optional)" value={form.hiring_manager} onChange={(e) => setForm({ ...form, hiring_manager: e.target.value })} />
        <select className={inputCls} value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })}>
          <option value="professional">Professional</option>
          <option value="enthusiastic">Enthusiastic</option>
          <option value="formal">Formal</option>
          <option value="conversational">Conversational</option>
        </select>
      </div>
      <textarea className={inputCls} placeholder="Anything specific to mention?" rows={2} value={form.extra_notes} onChange={(e) => setForm({ ...form, extra_notes: e.target.value })} />
      <Button className="mt-3" onClick={generate} loading={loading}>Generate Cover Letter</Button>

      {letter && (
        <textarea className={`${inputCls} mt-4`} rows={12} value={letter} onChange={(e) => setLetter(e.target.value)} />
      )}
    </div>
  );
}
