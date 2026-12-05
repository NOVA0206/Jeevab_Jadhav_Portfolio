"use client";

import { memo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CAPABILITY_DIMENSIONS, DEALZEBRA_CASE_STUDIES, DEALZEBRA_CONTEXT, PROFILE, PROJECTS, TIMELINE_NODES, VALUE_PILLARS,
} from "@/data/portfolio";
import { Beat, Chapter, Reveal } from "./Chapter";
import { ContactForm } from "./ContactForm";
import { EASE, TIME } from "./motion";

const TAGLINE = "Every idea has a beginning. Every journey builds something greater.";

const node = (id: string) => TIMELINE_NODES.find((n) => n.id === id)!;
const study = (id: string) => DEALZEBRA_CASE_STUDIES.find((c) => c.id === id)!;

const MILESTONES = [
  ["Computer science foundation", node("cs-foundation").narrative],
  ["Blockchain exploration", "An M.Sc. in Blockchain Technology, and DealSage Chain AI: a deal-card registry built on a Solidity smart contract on Polygon Amoy."],
  ["AI experimentation", "Working with LLM integration, RAG pipelines, embeddings, AI agents, MCP and prompt engineering."],
  ["Automation", "Consolidating about 100 spreadsheets into one data-management system to reduce manual data handling."],
  ["Product development", "Building across requirements, frontend, backend and APIs with Next.js, TypeScript, Python, FastAPI and Supabase."],
  ["Professional ownership", node("dealzebra-tpm").narrative],
];

const CONTRIBUTIONS = [
  { id: "product-development", letter: "A", name: "Product development", flow: "Buy-Side · Sell-Side · Fundraising · Debt · Strategic Partnership" },
  { id: "ai-intelligence", letter: "B", name: "AI and data intelligence", flow: "Raw documents → Extraction → LLM / RAG → Structured data → DealCards" },
  { id: "product-reliability", letter: "C", name: "Matchmaking reliability", flow: "Matched parties ⇄ Accept / reject feedback" },
  { id: "blockchain", letter: "D", name: "Blockchain trust", flow: "Polygon + IPFS alongside PostgreSQL" },
  { id: "product-strategy", letter: "E", name: "Product ownership", flow: "Requirements → PRDs → Execution → UAT → Deployment" },
];

export const Episodes = memo(function Episodes({ onStart, onStudy }: { onStart: () => void; onStudy: (project: number) => void }) {
  return (
    <>
      <section id="entry" className="chapter chapter-entry" aria-labelledby="entry-title">
        <div className="intro hero" data-shot="e1-wide">
          <header className="hero-title">
            <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: TIME.reveal, delay: 0.5 }}>
              Jeevan — The Next Arc
            </motion.p>
            <h1 id="entry-title">
              {PROFILE.displayName.split(" ").map((word, i) => (
                <motion.span key={word} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: TIME.reveal, ease: EASE, delay: 0.7 + i * 0.16 }}>
                  {word}{" "}
                </motion.span>
              ))}
            </h1>
            <motion.p className="role" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: TIME.reveal, delay: 1.15 }}>
              {PROFILE.shortTitle}
            </motion.p>
          </header>
          <motion.div className="hero-foot" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: TIME.reveal, ease: EASE, delay: 1.35 }}>
            <p className="narration">&ldquo;{PROFILE.heroQuote}&rdquo;</p>
            <div className="actions">
              <button type="button" className="button button-primary" onClick={onStart}>Begin the story</button>
              <Link href="/resume" className="button">Resume</Link>
            </div>
          </motion.div>
        </div>
        <div className="intro compose-center middle" data-shot="e1-quote">
          <Reveal className="intro-body lede">
            <p className="quote">{TAGLINE}</p>
            <p className="narration">{PROFILE.positioning}</p>
          </Reveal>
        </div>
      </section>

      <Chapter index={1} shot="e2-intro" layout="compose-left" line="Curiosity made me explore technology. Building products made me understand its purpose.">
        {["cs-foundation", "blockchain-msc", "ai-product-shift"].map((id, i) => {
          const n = node(id);
          return (
            <Beat key={id} shot={["e2-bsc", "e2-msc", "e2-shift"][i]}>
              <article className="panel">
                <p className="meta">{n.period}</p>
                <h3>{n.title}</h3>
                <p className="strong">{n.institution}</p>
                <p>{n.narrative}</p>
              </article>
            </Beat>
          );
        })}
      </Chapter>

      <Chapter index={2} shot="e3-intro" line="Every stage of my journey introduced a new way of thinking.">
        {MILESTONES.map(([title, text], i) => (
          <Beat key={title} shot={`e3-m${i}`} className={`${i % 2 ? "at-right" : "at-left"} ${["low", "high", "middle"][i % 3]}`}>
            <article className="panel">
              <p className="meta">Milestone {i + 1} of {MILESTONES.length}</p>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          </Beat>
        ))}
      </Chapter>

      <Chapter
        index={3}
        shot="e4-intro"
        layout="compose-flank"
        line="At DealZebra, I work at the intersection of business problems, product strategy and AI-powered engineering."
        extra={
          <>
            <p className="role">{DEALZEBRA_CONTEXT.role} · {DEALZEBRA_CONTEXT.product}</p>
            <p className="company">{DEALZEBRA_CONTEXT.company}</p>
          </>
        }
        foot={
          <div className="stats stats-flank">
            {DEALZEBRA_CONTEXT.platformMetrics.map((m) => (
              <p key={m.label}><b>{m.value}</b>{m.label}<small>{m.disclaimer}</small></p>
            ))}
          </div>
        }
      >
        {CONTRIBUTIONS.map((c) => {
          const s = study(c.id);
          return (
            <Beat key={c.id} shot={`e4-${c.letter.toLowerCase()}`} className="orbit">
              <div className="orbit-head">
                <p className="meta"><b>{c.letter}</b> {c.name}</p>
                <h3>{s.title}</h3>
                <p className="flow">{c.flow}</p>
                <p className="stack">{s.stack.join(" · ")}</p>
              </div>
              <article className="panel orbit-body">
                <h4>What I did</h4>
                <p>{s.execution}</p>
                <h4>Outcome</h4>
                <p>{s.outcome}</p>
                <details>
                  <summary>The problem and my thinking</summary>
                  <p>{s.problem}</p>
                  <p>{s.thinking}</p>
                </details>
              </article>
            </Beat>
          );
        })}
      </Chapter>

      <Chapter index={4} shot="e5-intro" line="Four problems, four places. Step closer to any of them.">
        {PROJECTS.map((p, i) => (
          <Beat key={p.id} shot={`e5-p${i}`} className={`${i % 2 ? "at-left" : "at-right"} low`}>
            <article className="panel">
              <p className="meta">{p.index} · {p.subtitle}</p>
              <h3>{p.title}</h3>
              <p>{p.story}</p>
              <p className="stack">{p.technology.join(" · ")}</p>
              <button type="button" className="button button-primary open-study" onClick={() => onStudy(i)}>
                Open case study
              </button>
            </article>
          </Beat>
        ))}
        <div className="intro compose-center" data-shot="e5-all">
          <Reveal className="intro-body lede">
            <p className="quote">Different problems, connected by the same way of building.</p>
          </Reveal>
        </div>
      </Chapter>

      <Chapter
        index={5}
        shot="e6-intro"
        layout="compose-flank compose-quartet"
        line="I don't see product, business and engineering as separate worlds. I see them as parts of the same problem-solving process."
        foot={<ul className="quartet">{VALUE_PILLARS.map((v) => <li key={v.id}>{v.title}</li>)}</ul>}
      >
        {VALUE_PILLARS.map((v, i) => (
          <Beat key={v.id} shot={`e6-f${i}`} className={`${i % 2 ? "at-right" : "at-left"} ${i < 2 ? "high" : "low"}`}>
            <article className="form-beat">
              <p className="meta">Form {v.index}</p>
              <h3>{v.title}</h3>
              <p className="statement">{v.statement}</p>
              <p>{v.focus}</p>
            </article>
          </Beat>
        ))}
        <Beat shot="e6-kit" className="spread">
          <h3 className="spread-title">The toolkit behind all four</h3>
          <div className="kit">
            {CAPABILITY_DIMENSIONS.map((d) => (
              <div key={d.id} className="panel">
                <h4>{d.title}</h4>
                <p>{d.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </Beat>
      </Chapter>

      <section id="contact" className="chapter chapter-contact" aria-labelledby="contact-title">
        <div className="intro compose-center" data-shot="e7-wide">
          <Reveal className="intro-body lede">
            <p className="eyebrow">Episode 07</p>
            <h2 id="contact-title">The Next Arc</h2>
            <p className="narration">&ldquo;The next chapter is still being written.&rdquo;</p>
          </Reveal>
        </div>
        <div className="contact" data-shot="e7-end">
          <Reveal>
            <p className="quote">Let&rsquo;s build something meaningful.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
});
