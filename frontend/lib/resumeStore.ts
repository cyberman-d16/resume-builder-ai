import { ResumeData, emptyResumeData } from "@/lib/types";

export interface StoredResume {
  id: string;
  title: string;
  template: string;
  data: ResumeData;
  ats_score: number;
  created_at: string;
  updated_at: string;
}

const KEY = "resumeai_resumes";

function readAll(): StoredResume[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(resumes: StoredResume[]) {
  localStorage.setItem(KEY, JSON.stringify(resumes));
}

export function listResumes(): StoredResume[] {
  return readAll().sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

export function getResume(id: string): StoredResume | null {
  return readAll().find((r) => r.id === id) || null;
}

export function createResume(title = "Untitled Resume", template = "modern-1", data: ResumeData = emptyResumeData()): StoredResume {
  const now = new Date().toISOString();
  const resume: StoredResume = {
    id: crypto.randomUUID(),
    title,
    template,
    data,
    ats_score: 0,
    created_at: now,
    updated_at: now,
  };
  const all = readAll();
  all.push(resume);
  writeAll(all);
  return resume;
}

export function updateResume(id: string, patch: Partial<Pick<StoredResume, "title" | "template" | "data" | "ats_score">>) {
  const all = readAll();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch, updated_at: new Date().toISOString() };
  writeAll(all);
  return all[idx];
}

export function deleteResume(id: string) {
  writeAll(readAll().filter((r) => r.id !== id));
}

export function duplicateResume(id: string): StoredResume | null {
  const original = getResume(id);
  if (!original) return null;
  return createResume(`${original.title} (Copy)`, original.template, original.data);
}
