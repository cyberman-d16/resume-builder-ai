import Link from "next/link";
import { useRouter } from "next/router";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const links = [
    { href: "/dashboard", label: "My Resumes" },
    { href: "/interview-prep", label: "Interview Prep" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-bold text-brand-700">ResumeAI Pro</Link>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm ${router.pathname === l.href ? "text-brand-700 font-semibold" : "text-gray-500"}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
