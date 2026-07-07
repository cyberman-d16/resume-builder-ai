export interface PersonalInfo {
  full_name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export interface ExperienceItem {
  title: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  start_date: string;
  end_date: string;
}

export interface ResumeData {
  personal_info: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: { technical: string[]; soft: string[] };
  certifications: string[];
  projects: { name: string; description: string }[];
  volunteer: { role: string; org: string; description: string }[];
  awards: string[];
  languages: string[];
  interests: string[];
  references: string[];
  custom_sections: { title: string; content: string }[];
}

export function emptyResumeData(): ResumeData {
  return {
    personal_info: { full_name: "", title: "", email: "", phone: "", location: "", links: [] },
    summary: "",
    experience: [],
    education: [],
    skills: { technical: [], soft: [] },
    certifications: [],
    projects: [],
    volunteer: [],
    awards: [],
    languages: [],
    interests: [],
    references: [],
    custom_sections: [],
  };
}

export const TEMPLATES = [
  { id: "modern-1", name: "Modern Blue", category: "Modern" },
  { id: "modern-2", name: "Modern Slate", category: "Modern" },
  { id: "minimal-1", name: "Minimal Clean", category: "Minimal" },
  { id: "minimal-2", name: "Minimal Serif", category: "Minimal" },
  { id: "corporate-1", name: "Corporate Classic", category: "Corporate" },
  { id: "executive-1", name: "Executive Dark", category: "Executive" },
  { id: "creative-1", name: "Creative Accent", category: "Creative" },
  { id: "academic-1", name: "Academic Formal", category: "Academic" },
  { id: "student-1", name: "Student Fresh", category: "Student" },
  { id: "engineering-1", name: "Engineering Grid", category: "Engineering" },
];
