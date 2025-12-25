import Link from "next/link";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ApniSec — Cybersecurity Issue Management",
  description:
    "ApniSec provides cloud security, VAPT, and red team assessment workflows to help teams triage, track, and remediate cybersecurity issues.",
  openGraph: {
    title: "ApniSec — Cybersecurity Issue Management",
    description: "Cloud security, VAPT, and red team assessment workflows for modern teams.",
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="font-semibold tracking-wide">ApniSec</div>
          <nav className="flex items-center gap-4 text-sm">
            <a className="text-zinc-300 hover:text-white" href="#services">
              Services
            </a>
            <a className="text-zinc-300 hover:text-white" href="#why">
              Why us
            </a>
            <Link className="rounded-md border border-zinc-700 px-3 py-1.5 hover:border-zinc-500" href="/login">
              Login
            </Link>
            <Link className="rounded-md bg-white px-3 py-1.5 text-zinc-950 hover:bg-zinc-200" href="/register">
              Register
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
          ApniSec cybersecurity workflows for cloud security, VAPT, and red team assessments.
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-zinc-300">
          ApniSec helps engineering teams identify risk early with cloud security reviews, VAPT, and red team assessments.
          Get clear findings, remediation guidance, and measurable improvement.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="rounded-md bg-white px-4 py-2 text-zinc-950 hover:bg-zinc-200" href="/dashboard">
            Go to Dashboard
          </Link>
          <a
            className="rounded-md border border-zinc-700 px-4 py-2 text-zinc-100 hover:border-zinc-500"
            href="#services"
          >
            Explore services
          </a>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-2xl font-semibold">Services</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Cloud Security",
              desc: "Architecture review, IAM hardening, misconfig detection, and secure-by-default patterns.",
            },
            {
              title: "Red Team Assessment",
              desc: "Adversary simulation to validate detection, response, and real-world risk.",
            },
            {
              title: "VAPT",
              desc: "Vulnerability assessment and penetration testing focused on practical remediation.",
            },
          ].map((card) => (
            <div key={card.title} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
              <h3 className="font-medium">{card.title}</h3>
              <p className="mt-2 text-sm text-zinc-300">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="why" className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-2xl font-semibold">Why ApniSec</h2>
        <ul className="mt-4 grid gap-3 text-zinc-300 md:grid-cols-2">
          <li className="rounded-xl border border-zinc-800 p-5">Actionable reports with remediation playbooks.</li>
          <li className="rounded-xl border border-zinc-800 p-5">Fast turnaround for engineering velocity.</li>
          <li className="rounded-xl border border-zinc-800 p-5">Repeatable checks you can automate.</li>
          <li className="rounded-xl border border-zinc-800 p-5">Clear prioritization by real risk.</li>
        </ul>
      </section>

      <footer className="mt-16 border-t border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-zinc-400">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>© {new Date().getFullYear()} ApniSec</span>
            <span>Security engineering • Cloud • VAPT • Red Team</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
