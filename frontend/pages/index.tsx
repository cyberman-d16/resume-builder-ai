import Link from "next/link";

export default function Home() {
  const features = [
    { title: "AI Resume Builder", desc: "Drag-and-drop sections with AI writing help in every field." },
    { title: "ATS Score Checker", desc: "Get a 0-100 score with a breakdown of exactly what to fix." },
    { title: "Job Description Matcher", desc: "Paste a job post, get a match %, and tailor your resume instantly." },
    { title: "AI Cover Letters", desc: "Personalized cover letters generated from your resume in seconds." },
    { title: "10 Professional Templates", desc: "Corporate, Modern, Creative, Academic, Executive, and more." },
    { title: "Upload & Improve", desc: "Upload your existing PDF/DOCX resume and let AI restructure it." },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <nav className="max-w-6xl mx-auto flex justify-between items-center py-6 px-4">
        <span className="text-xl font-bold text-brand-700">ResumeAI Pro</span>
        <Link href="/dashboard" className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold">
          My Resumes
        </Link>
      </nav>

      <header className="max-w-4xl mx-auto text-center pt-16 pb-20 px-4">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
          Land more interviews with an <span className="text-brand-600">AI-optimized resume</span>
        </h1>
        <p className="mt-5 text-lg text-gray-600 max-w-2xl mx-auto">
          Enter your info and let AI build, score, and tailor your resume — no account needed.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/dashboard" className="px-6 py-3 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700">
            Build my resume — free
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 px-4 pb-24">
        {features.map((f) => (
          <div key={f.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
            <p className="text-sm text-gray-600">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
