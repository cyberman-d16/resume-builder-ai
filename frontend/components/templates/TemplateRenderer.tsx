import { ResumeData } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="text-xs font-bold tracking-widest uppercase mb-1">{title}</h3>
      {children}
    </div>
  );
}

function Header({ data }: { data: ResumeData }) {
  const p = data.personal_info;
  return (
    <div>
      <h1 className="text-2xl font-bold">{p.full_name || "Your Name"}</h1>
      <p className="text-sm opacity-80">{p.title}</p>
      <p className="text-xs opacity-70 mt-1">
        {[p.email, p.phone, p.location].filter(Boolean).join("  •  ")}
      </p>
    </div>
  );
}

function BaseBody({ data }: { data: ResumeData }) {
  return (
    <>
      {data.summary && (
        <Section title="Summary">
          <p className="text-sm leading-snug">{data.summary}</p>
        </Section>
      )}
      {data.experience?.length > 0 && (
        <Section title="Experience">
          {data.experience.map((e, i) => (
            <div key={i} className="mb-2">
              <div className="flex justify-between text-sm font-semibold">
                <span>{e.title} — {e.company}</span>
                <span className="opacity-70 text-xs">{e.start_date} – {e.end_date}</span>
              </div>
              <ul className="list-disc ml-4 text-sm">
                {e.bullets?.map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            </div>
          ))}
        </Section>
      )}
      {data.education?.length > 0 && (
        <Section title="Education">
          {data.education.map((e, i) => (
            <div key={i} className="text-sm mb-1">
              <span className="font-semibold">{e.degree}</span>, {e.institution} ({e.start_date}–{e.end_date})
            </div>
          ))}
        </Section>
      )}
      {(data.skills?.technical?.length > 0 || data.skills?.soft?.length > 0) && (
        <Section title="Skills">
          <p className="text-sm">{[...(data.skills.technical||[]), ...(data.skills.soft||[])].join(", ")}</p>
        </Section>
      )}
      {data.projects?.length > 0 && (
        <Section title="Projects">
          {data.projects.map((pr, i) => (
            <div key={i} className="text-sm mb-1"><span className="font-semibold">{pr.name}:</span> {pr.description}</div>
          ))}
        </Section>
      )}
      {data.certifications?.length > 0 && (
        <Section title="Certifications"><p className="text-sm">{data.certifications.join(", ")}</p></Section>
      )}
      {data.languages?.length > 0 && (
        <Section title="Languages"><p className="text-sm">{data.languages.join(", ")}</p></Section>
      )}
      {data.awards?.length > 0 && (
        <Section title="Awards"><p className="text-sm">{data.awards.join(", ")}</p></Section>
      )}
      {data.custom_sections?.map((cs, i) => (
        <Section key={i} title={cs.title}><p className="text-sm">{cs.content}</p></Section>
      ))}
    </>
  );
}

const STYLE_MAP: Record<string, { wrap: string; headerWrap: string }> = {
  "modern-1": { wrap: "bg-white text-gray-900", headerWrap: "bg-brand-600 text-white p-6 -m-8 mb-6" },
  "modern-2": { wrap: "bg-white text-slate-800", headerWrap: "bg-slate-700 text-white p-6 -m-8 mb-6" },
  "minimal-1": { wrap: "bg-white text-gray-900", headerWrap: "border-b-2 border-gray-900 pb-3 mb-6" },
  "minimal-2": { wrap: "bg-white text-gray-900 font-serif", headerWrap: "text-center border-b pb-3 mb-6" },
  "corporate-1": { wrap: "bg-white text-blue-950", headerWrap: "bg-blue-50 border-l-4 border-blue-800 p-4 mb-6" },
  "executive-1": { wrap: "bg-neutral-50 text-neutral-900", headerWrap: "bg-neutral-900 text-white p-6 -m-8 mb-6" },
  "creative-1": { wrap: "bg-white text-gray-900", headerWrap: "bg-gradient-to-r from-pink-500 to-orange-400 text-white p-6 -m-8 mb-6 rounded-b-3xl" },
  "academic-1": { wrap: "bg-white text-gray-900 font-serif", headerWrap: "text-center border-b-2 border-double border-gray-700 pb-3 mb-6" },
  "student-1": { wrap: "bg-white text-teal-950", headerWrap: "bg-teal-500 text-white p-6 -m-8 mb-6" },
  "engineering-1": { wrap: "bg-white text-gray-900", headerWrap: "border-2 border-gray-800 p-4 mb-6" },
};

export default function TemplateRenderer({ templateId, data }: { templateId: string; data: ResumeData }) {
  const style = STYLE_MAP[templateId] || STYLE_MAP["modern-1"];
  return (
    <div className={`print-page shadow-lg p-8 w-full max-w-[800px] mx-auto ${style.wrap}`} style={{ minHeight: "1000px" }}>
      <div className={style.headerWrap}>
        <Header data={data} />
      </div>
      <BaseBody data={data} />
    </div>
  );
}
