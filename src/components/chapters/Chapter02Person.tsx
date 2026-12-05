"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { TIMELINE_NODES, PROFILE } from "@/data/portfolio";

export default function Chapter02Person() {
  const [activeNodeId, setActiveNodeId] = useState(TIMELINE_NODES[0].id);
  const activeNode =
    TIMELINE_NODES.find((n) => n.id === activeNodeId) ?? TIMELINE_NODES[0];

  return (
    <section
      id="person"
      data-chapter="1"
      aria-label="Chapter 02: The Person Behind The Product"
      className="relative min-h-screen flex items-center px-5 sm:px-8 md:px-14 lg:px-24 py-24 pointer-events-none"
    >
      <div className="mx-auto w-full max-w-6xl pointer-events-auto">
        <div className="mb-12 max-w-3xl">
          <p className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.26em] text-accent">
            Chapter 02 · The Person Behind The Product
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-syne)] text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-fg">
            &ldquo;Curiosity made me explore technology. Building products made me understand its purpose.&rdquo;
          </h2>
          <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed">
            Based in {PROFILE.location}, my journey combines computer science,
            blockchain technology, artificial intelligence, product development and
            business problem-solving.
          </p>
        </div>

        {/* Interactive Spatial Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            {TIMELINE_NODES.map((node, index) => {
              const isActive = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNodeId(node.id)}
                  className={`group text-left rounded-2xl border p-4 sm:p-5 transition-all duration-300 ${
                    isActive
                      ? "bg-surface/90 border-accent/60 shadow-lg"
                      : "bg-bg/70 border-fg/10 hover:border-fg/25"
                  } backdrop-blur-md`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-accent">
                      0{index + 1} · {node.period}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-accent transition-opacity duration-300" style={{ opacity: isActive ? 1 : 0.25 }} />
                  </div>
                  <h3 className="mt-2 font-[family-name:var(--font-syne)] text-lg font-bold text-fg">
                    {node.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted">{node.institution}</p>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeNode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 rounded-3xl border border-fg/10 bg-surface/80 p-7 sm:p-10 backdrop-blur-xl"
          >
            <span className="inline-block font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.22em] text-accent">
              {activeNode.domain}
            </span>
            <h3 className="mt-3 font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-bold text-fg">
              {activeNode.title}
            </h3>
            <p className="mt-2 text-sm font-medium text-fg/80">
              {activeNode.institution} · {activeNode.period}
            </p>
            <div className="my-6 h-[1px] w-full bg-fg/10" />
            <p className="text-base sm:text-lg leading-relaxed text-muted">
              {activeNode.narrative}
            </p>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 pt-6 border-t border-fg/10">
              {["Computer Science", "Blockchain Tech", "AI & Product"].map((tag) => (
                <div
                  key={tag}
                  className="rounded-xl border border-fg/10 bg-bg/70 px-3.5 py-2.5 text-xs font-medium text-fg"
                >
                  {tag}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
