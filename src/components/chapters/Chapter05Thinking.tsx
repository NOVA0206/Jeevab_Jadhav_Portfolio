"use client";

import { motion } from "framer-motion";
import { CAPABILITY_DIMENSIONS } from "@/data/portfolio";

export default function Chapter05Thinking({
  activeIndex,
  onSelect,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const activeDim =
    CAPABILITY_DIMENSIONS[activeIndex] ?? CAPABILITY_DIMENSIONS[0];

  return (
    <section
      id="thinking"
      data-chapter="4"
      aria-label="Chapter 05: My Product Thinking"
      className="relative min-h-screen flex items-center px-5 sm:px-8 md:px-14 lg:px-24 py-28 pointer-events-none"
    >
      <div className="mx-auto w-full max-w-6xl pointer-events-auto">
        <div className="max-w-3xl mb-12">
          <p className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.26em] text-accent">
            Chapter 05 · My Product Thinking
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold leading-tight text-fg">
            &ldquo;Good products are not built by technology alone.&rdquo;
          </h2>
          <p className="mt-4 text-base text-muted leading-relaxed">
            Bridging business strategy, AI intelligence, technical architecture
            and measurable growth across four connected capability dimensions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {CAPABILITY_DIMENSIONS.map((dim, index) => {
              const isSelected = dim.id === activeDim.id;
              return (
                <button
                  key={dim.id}
                  type="button"
                  onClick={() => onSelect(index)}
                  className={`text-left rounded-2xl border p-5 transition-all duration-300 backdrop-blur-md ${
                    isSelected
                      ? "bg-surface/90 border-accent/70 shadow-lg"
                      : "bg-bg/70 border-fg/10 hover:border-fg/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-widest text-accent">
                      {dim.index} — {dim.title}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSelected ? "bg-accent" : "bg-fg/20"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeDim.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-7 rounded-3xl border border-fg/10 bg-surface/85 p-7 sm:p-10 backdrop-blur-xl flex flex-col justify-between"
          >
            <div>
              <span className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.22em] text-accent">
                Dimension {activeDim.index}
              </span>
              <h3 className="mt-2 font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-bold text-fg">
                {activeDim.title}
              </h3>
              <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
                {activeDim.summary}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6 border-t border-fg/10">
              {activeDim.items.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-fg/10 bg-bg/70 px-4 py-3 text-sm font-medium text-fg"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
