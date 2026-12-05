"use client";

import Link from "next/link";
import { ArrowLeft, Printer, ExternalLink } from "lucide-react";
import {
  CAPABILITY_DIMENSIONS,
  DEALZEBRA_CASE_STUDIES,
  DEALZEBRA_CONTEXT,
  PROFILE,
  PROJECTS,
  TIMELINE_NODES,
} from "@/data/portfolio";
import { ThemeToggle } from "@/components/anime/ThemeToggle";

export default function ResumePage() {
  return (
    <div className="min-h-screen bg-bg text-fg py-12 px-5 sm:px-8 print:bg-white print:text-black print:py-0 print:px-0">
      <div className="mx-auto max-w-4xl">
        {/* Top Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-fg/10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-none border border-fg/15 bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wider text-fg hover:border-accent hover:text-accent transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <span className="ml-auto">
            <ThemeToggle />
          </span>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-none bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-onaccent hover:bg-accent2 transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        {/* Resume Document */}
        <article className="rounded-none border border-fg/10 bg-surface/80 p-7 sm:p-12 print:border-0 print:bg-white print:p-6">
          <header className="pb-6 border-b border-fg/10 print:border-gray-300">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
              {PROFILE.name}
            </h1>
            <p className="mt-2 text-sm sm:text-base font-semibold text-accent print:text-orange-700">
              {PROFILE.fullTitle}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted print:text-gray-600">
              <span>{PROFILE.location}</span>
              <a href={`mailto:${PROFILE.email}`} className="hover:text-fg">
                {PROFILE.email}
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-fg"
              >
                <span>LinkedIn</span>
                <ExternalLink className="h-3 w-3 no-print" />
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-fg"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3 no-print" />
              </a>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-fg/90 print:text-gray-800">
              {PROFILE.positioning}
            </p>
          </header>

          {/* Experience */}
          <section className="mt-7 pb-7 border-b border-fg/10 print:border-gray-300">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.22em] text-accent print:text-orange-700">
              Experience
            </h2>
            <div className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold">
                  {DEALZEBRA_CONTEXT.role} — {DEALZEBRA_CONTEXT.company}
                </h3>
                <span className="text-xs text-muted print:text-gray-600">
                  Product: {DEALZEBRA_CONTEXT.product}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted print:text-gray-700">
                {DEALZEBRA_CONTEXT.story} Platform-wide context: 4,000+ active
                proposals and 1,000+ professional deal-makers.
              </p>

              <ul className="mt-4 space-y-2.5 text-sm text-fg/90 print:text-gray-800">
                {DEALZEBRA_CASE_STUDIES.map((cs) => (
                  <li key={cs.id} className="leading-relaxed">
                    <span className="font-semibold text-accent print:text-orange-700">
                      {cs.pillar}:{" "}
                    </span>
                    {cs.execution}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Selected Projects */}
          <section className="mt-7 pb-7 border-b border-fg/10 print:border-gray-300">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.22em] text-accent print:text-orange-700">
              Selected Projects
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROJECTS.map((project) => (
                <div
                  key={project.id}
                  className="rounded-none border border-fg/10 bg-bg/60 p-4 print:border-gray-300 print:bg-gray-50"
                >
                  <h3 className="font-display text-base font-bold">
                    {project.title}
                  </h3>
                  <p className="mt-1 text-xs text-accent print:text-orange-700">
                    {project.technology.join(" · ")}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted print:text-gray-700">
                    {project.story}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Capabilities */}
          <section className="mt-7 pb-7 border-b border-fg/10 print:border-gray-300">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.22em] text-accent print:text-orange-700">
              Core Capabilities
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CAPABILITY_DIMENSIONS.map((dim) => (
                <div key={dim.id}>
                  <h3 className="text-sm font-bold">{dim.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted print:text-gray-700">
                    {dim.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section className="mt-7">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.22em] text-accent print:text-orange-700">
              Education
            </h2>
            <div className="mt-4 space-y-3">
              {TIMELINE_NODES.filter(
                (n) => n.id === "blockchain-msc" || n.id === "cs-foundation"
              ).map((edu) => (
                <div
                  key={edu.id}
                  className="flex flex-wrap items-baseline justify-between gap-2"
                >
                  <div>
                    <h3 className="text-sm font-bold">{edu.title}</h3>
                    <p className="text-xs text-muted print:text-gray-700">
                      {edu.institution}
                    </p>
                  </div>
                  <span className="font-mono-tech text-xs text-muted print:text-gray-600">
                    {edu.period}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
