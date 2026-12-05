"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import { PROJECTS } from "@/data/portfolio";

interface Chapter04ProjectsProps {
  selectedProjectId: string;
  onSelectProject: (id: string) => void;
}

export default function Chapter04Projects({
  selectedProjectId,
  onSelectProject,
}: Chapter04ProjectsProps) {
  const activeProject =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0];

  return (
    <section
      id="projects"
      data-chapter="3"
      aria-label="Chapter 04: Things I've Built"
      className="relative min-h-screen flex items-center px-5 sm:px-8 md:px-14 lg:px-24 py-28 pointer-events-none"
    >
      <div className="mx-auto w-full max-w-6xl pointer-events-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.26em] text-accent">
              Chapter 04 · Things I&apos;ve Built
            </p>
            <h2 className="mt-4 font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-fg">
              Selected Product Systems
            </h2>
          </div>
          <p className="max-w-sm text-xs sm:text-sm text-muted">
            Select a project below to inspect the architecture, problem and
            outcome.
          </p>
        </div>

        {/* Spatial Project Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
          {PROJECTS.map((project) => {
            const isSelected = project.id === activeProject.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className={`text-left rounded-2xl border p-4 sm:p-5 transition-all duration-300 backdrop-blur-md ${
                  isSelected
                    ? "bg-surface/95 border-accent shadow-lg"
                    : "bg-bg/75 border-fg/10 hover:border-fg/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-jetbrains)] text-xs text-accent">
                    {project.index}
                  </span>
                  <Layers
                    className={`h-4 w-4 ${
                      isSelected ? "text-accent" : "text-muted/50"
                    }`}
                  />
                </div>
                <h3 className="mt-3 font-[family-name:var(--font-syne)] text-base sm:text-lg font-bold text-fg leading-snug">
                  {project.title}
                </h3>
                <p className="mt-1 text-xs text-muted">{project.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Active Project Spatial Detail Panel */}
        <motion.div
          key={activeProject.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border border-fg/10 bg-surface/85 p-6 sm:p-10 backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <span className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.22em] text-accent">
                Project {activeProject.index} · {activeProject.subtitle}
              </span>
              <h3 className="mt-2 font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-extrabold text-fg">
                {activeProject.title}
              </h3>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-fg/90">
                {activeProject.story}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {activeProject.technology.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-fg/10 bg-bg/80 px-3.5 py-1 font-[family-name:var(--font-jetbrains)] text-xs text-fg"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="rounded-2xl border border-fg/5 bg-bg/65 p-5">
                  <div className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-accent">
                    Problem
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {activeProject.problem}
                  </p>
                </div>

                <div className="rounded-2xl border border-fg/5 bg-bg/65 p-5">
                  <div className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-accent">
                    Solution
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {activeProject.solution}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="rounded-2xl border border-fg/10 bg-bg/75 p-5">
                <div className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-accent">
                  My Role
                </div>
                <p className="mt-2 text-sm font-medium text-fg">
                  {activeProject.role}
                </p>
              </div>

              <div className="rounded-2xl border border-accent/25 bg-bg/75 p-5">
                <div className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-accent">
                  Outcome
                </div>
                <p className="mt-2 text-sm leading-relaxed text-fg">
                  {activeProject.outcome}
                </p>
              </div>

              {activeProject.image && (
                <div className="relative overflow-hidden rounded-2xl border border-fg/10 bg-bg">
                  <Image
                    src={activeProject.image}
                    alt={`${activeProject.title} interface preview`}
                    width={640}
                    height={360}
                    className="h-44 w-full object-cover opacity-90"
                  />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
