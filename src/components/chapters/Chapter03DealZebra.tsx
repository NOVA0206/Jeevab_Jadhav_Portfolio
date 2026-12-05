"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DEALZEBRA_CASE_STUDIES,
  DEALZEBRA_CONTEXT,
} from "@/data/portfolio";

export function Chapter03DealZebra({
  reducedMotion,
  activeLayerIndex,
  onSelectLayer,
}: {
  reducedMotion: boolean;
  activeLayerIndex: number;
  onSelectLayer: (index: number) => void;
}) {
  const [activeStudyId, setActiveStudyId] = useState(
    DEALZEBRA_CASE_STUDIES[0].id
  );

  const activeStudy =
    DEALZEBRA_CASE_STUDIES.find((s) => s.id === activeStudyId) ??
    DEALZEBRA_CASE_STUDIES[0];

  return (
    <section
      id="dealzebra"
      className="relative min-h-screen py-28 sm:py-36 px-6 sm:px-10 lg:px-16"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header + Platform Context */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-16">
          <div className="lg:col-span-8">
            <p className="font-mono-tech text-xs tracking-[0.28em] text-accent uppercase mb-4">
              CHAPTER 03 // THE PRODUCT JOURNEY — DEALZEBRA
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-fg mb-5">
              {DEALZEBRA_CONTEXT.product}
            </h2>
            <p className="text-lg sm:text-xl text-fg mb-4">
              {DEALZEBRA_CONTEXT.description}
            </p>
            <p className="font-mono-tech text-xs sm:text-sm tracking-wider text-fg/85 uppercase mb-4">
              {DEALZEBRA_CONTEXT.role} · {DEALZEBRA_CONTEXT.company}
            </p>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl">
              &ldquo;{DEALZEBRA_CONTEXT.story}&rdquo;
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-4">
            {DEALZEBRA_CONTEXT.platformMetrics.map((metric) => (
              <div
                key={metric.label}
                className="p-5 rounded-2xl bg-surface/85 backdrop-blur-md border border-fg/10"
              >
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-accent mb-1">
                  {metric.value}
                </div>
                <div className="text-xs font-semibold text-fg mb-1">
                  {metric.label}
                </div>
                <div className="font-mono-tech text-[10px] text-muted uppercase tracking-wider">
                  {metric.disclaimer}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Ecosystem Layers */}
        <div className="mb-16">
          <p className="font-mono-tech text-[11px] tracking-[0.25em] text-muted uppercase mb-4">
            Product Ecosystem Architecture
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {DEALZEBRA_CONTEXT.ecosystemPillars.map((label, index) => {
              const selected = index === activeLayerIndex;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectLayer(index)}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? "bg-surface/95 border-accent/60"
                      : "bg-bg/70 border-fg/10 hover:border-fg/25"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono-tech text-[11px] text-accent">
                      0{index + 1}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selected ? "bg-accent" : "bg-fg/20"
                      }`}
                    />
                  </div>
                  <h3 className="text-sm font-semibold text-fg">{label}</h3>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Case-Study Scenes (A–E) */}
        <div className="rounded-3xl bg-surface/85 backdrop-blur-xl border border-fg/10 overflow-hidden">
          <div className="flex flex-wrap border-b border-fg/10 bg-bg/70">
            {DEALZEBRA_CASE_STUDIES.map((cs) => {
              const isActive = cs.id === activeStudy.id;
              return (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => setActiveStudyId(cs.id)}
                  className={`flex items-center gap-2.5 px-5 py-4 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-accent text-fg bg-surface/60"
                      : "border-transparent text-muted hover:text-fg"
                  }`}
                >
                  <span className="font-mono-tech text-xs text-accent">
                    {cs.code}.
                  </span>
                  <span>{cs.title}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStudy.id}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="p-6 sm:p-10"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
                <div>
                  <span className="font-mono-tech text-xs tracking-[0.2em] text-accent uppercase">
                    Case Study {activeStudy.code}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-fg mt-1">
                    {activeStudy.title}
                  </h3>
                  <p className="text-sm text-muted mt-1">
                    {activeStudy.pillar}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeStudy.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-full bg-surface border border-fg/10 font-mono-tech text-[11px] text-fg/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-5 rounded-2xl bg-bg/80 border border-fg/10">
                  <h4 className="font-mono-tech text-[11px] tracking-[0.2em] text-accent uppercase mb-2.5">
                    01 · Problem
                  </h4>
                  <p className="text-sm text-muted leading-relaxed">
                    {activeStudy.problem}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-bg/80 border border-fg/10">
                  <h4 className="font-mono-tech text-[11px] tracking-[0.2em] text-accent uppercase mb-2.5">
                    02 · Thinking
                  </h4>
                  <p className="text-sm text-muted leading-relaxed">
                    {activeStudy.thinking}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-bg/80 border border-fg/10">
                  <h4 className="font-mono-tech text-[11px] tracking-[0.2em] text-accent uppercase mb-2.5">
                    03 · Execution
                  </h4>
                  <p className="text-sm text-muted leading-relaxed">
                    {activeStudy.execution}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-surface/90 border border-accent/30">
                  <h4 className="font-mono-tech text-[11px] tracking-[0.2em] text-accent uppercase mb-2.5">
                    04 · Outcome
                  </h4>
                  <p className="text-sm text-fg leading-relaxed">
                    {activeStudy.outcome}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
