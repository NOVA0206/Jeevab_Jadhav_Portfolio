"use client";

import { motion } from "framer-motion";
import { VALUE_PILLARS } from "@/data/portfolio";

export function Chapter06Value({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  return (
    <section
      id="value"
      className="relative min-h-screen py-28 sm:py-36 px-6 sm:px-10 lg:px-16"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-16">
          <p className="font-mono-tech text-xs tracking-[0.28em] text-accent uppercase mb-4">
            CHAPTER 06 // WHAT I BRING TO THE TABLE
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-fg">
            &ldquo;From understanding the problem to delivering the product.&rdquo;
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {VALUE_PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.id}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group relative p-7 sm:p-9 rounded-3xl bg-surface/85 backdrop-blur-xl border border-fg/10 hover:border-accent/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono-tech text-xs tracking-[0.25em] text-accent">
                  PILLAR // {pillar.index}
                </span>
                <span className="w-8 h-[1px] bg-fg/20 group-hover:w-14 group-hover:bg-accent transition-all" />
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-fg mb-3">
                {pillar.title}
              </h3>

              <p className="text-base sm:text-lg text-fg/90 font-medium leading-relaxed mb-4">
                {pillar.statement}
              </p>

              <p className="text-sm text-muted leading-relaxed">
                {pillar.focus}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
