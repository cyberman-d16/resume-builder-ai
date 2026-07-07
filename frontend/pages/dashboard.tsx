import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AppLayout from "@/components/ui/AppLayout";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";
import { emptyResumeData } from "@/lib/types";
import { listResumes, createResume, duplicateResume, deleteResume, StoredResume } from "@/lib/resumeStore";

export default function Dashboard() {
  const router = useRouter();
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [uploading, setUploading] = useState(false);

  function load() {
    setResumes(listResumes());
  }

  useEffect(() => { load(); }, []);

  function handleCreate() {
    const resume = createResume("Untitled Resume", "modern-1", emptyResumeData());
    router.push(`/builder/${resume.id}`);
  }

  function handleDuplicate(id: string) {
    duplicateResume(id);
    load();
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this resume permanently?")) return;
    deleteResume(id);
    load();
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data: parsed } = await api.post("/api/upload/resume", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const merged = { ...emptyResumeData(), ...parsed.structured };
      const resume = createResume(
        `${file.name.replace(/\.(pdf|docx|txt)$/i, "")} (Imported)`,
        "modern-1",
        merged
      );
      router.push(`/builder/${resume.id}`);
    } catch (err: any) {
      alert(err?.response?.data?.detail || "Could not process that file.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const avgAts = resumes.length
    ? Math.round(resumes.reduce((s, r) => s + (r.ats_score || 0), 0) / resumes.length)
    : 0;

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Resumes</h1>
        <div className="flex gap-2">
          <label className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-brand-700 border border-brand-200 hover:bg-brand-50 cursor-pointer">
            {uploading ? "Processing…" : "Upload existing resume"}
            <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
          <Button onClick={handleCreate}>+ New Resume</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <p className="text-xs text-gray-500 uppercase font-semibold">Total Resumes</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{resumes.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <p className="text-xs text-gray-500 uppercase font-semibold">Avg. ATS Score</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{avgAts}/100</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border">
          <p className="text-xs text-gray-500 uppercase font-semibold">Stored</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">In this browser</p>
        </div>
      </div>

      {resumes.length === 0 ? (
        <div className="bg-white rounded-xl border p-10 text-center">
          <p className="text-gray-600 mb-4">You haven't created any resumes yet.</p>
          <Button onClick={handleCreate}>Create your first resume</Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {resumes.map((r) => (
            <div key={r.id} className="bg-white rounded-xl border shadow-sm p-5">
              <h3 className="font-semibold text-gray-900">{r.title}</h3>
              <p className="text-xs text-gray-500 mt-1">Template: {r.template}</p>
              <p className="text-xs text-gray-500">ATS Score: {r.ats_score}/100</p>
              <div className="flex gap-2 mt-4">
                <Button variant="secondary" onClick={() => router.push(`/builder/${r.id}`)}>Edit</Button>
                <Button variant="ghost" onClick={() => handleDuplicate(r.id)}>Duplicate</Button>
                <Button variant="ghost" onClick={() => handleDelete(r.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-8 text-center">
        Resumes are saved in this browser only — no account needed, but they won't follow you to another device or browser.
      </p>
    </AppLayout>
  );
}
