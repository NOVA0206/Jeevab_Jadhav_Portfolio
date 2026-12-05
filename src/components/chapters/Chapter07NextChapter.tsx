"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import emailjs from "@emailjs/browser";
import { ArrowUpRight, FileText, Mail, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

export default function Chapter07NextChapter() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formRef.current) return;
    setStatus("sending");

    try {
      await emailjs.sendForm(
        "service_xfc8jnl",
        "template_lm4boqu",
        formRef.current,
        "JIZ8ozyqgqBX6fbJ3"
      );
      setStatus("sent");
      formRef.current.reset();
    } catch (err) {
      console.error("Failed to send message:", err);
      setStatus("error");
    }
  };

  return (
    <section
      id="contact"
      data-chapter="6"
      aria-label="Chapter 07: The Next Chapter"
      className="relative min-h-screen flex items-center px-5 sm:px-8 md:px-14 lg:px-24 py-28 pointer-events-none"
    >
      <div className="mx-auto w-full max-w-6xl pointer-events-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Narrative & Identity */}
          <div className="lg:col-span-6">
            <p className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.26em] text-accent">
              Chapter 07 · The Next Chapter
            </p>
            <h2 className="mt-4 font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold leading-tight text-fg">
              &ldquo;The next great product starts with a problem worth solving.&rdquo;
            </h2>
            <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed">
              I&apos;m always interested in meaningful problems, ambitious ideas
              and opportunities to build products that matter.
            </p>

            <div className="mt-8 rounded-2xl border border-fg/10 bg-surface/80 p-6 backdrop-blur-md">
              <div className="font-[family-name:var(--font-syne)] text-xl font-bold text-fg">
                {PROFILE.name}
              </div>
              <div className="mt-1 text-sm text-accent font-medium">
                {PROFILE.shortTitle}
              </div>
              <div className="mt-1 text-xs text-muted">Pune, India</div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 bg-bg/80 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-fg hover:border-accent hover:text-accent transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 bg-bg/80 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-fg hover:border-accent hover:text-accent transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 bg-bg/80 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-fg hover:border-accent hover:text-accent transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Email</span>
                </a>
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 border border-accent/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-accent hover:bg-accent hover:text-onaccent transition-colors"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Download Resume</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-6">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="rounded-3xl border border-fg/10 bg-surface/85 p-7 sm:p-9 backdrop-blur-xl flex flex-col gap-5"
            >
              <div>
                <h3 className="font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-bold text-fg">
                  Start a Conversation
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted">
                  Direct inquiry for AI Technical Product Management, AI product
                  architecture or strategic collaboration.
                </p>
              </div>

              <div>
                <label
                  htmlFor="user_name"
                  className="block font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-muted mb-2"
                >
                  Name
                </label>
                <input
                  id="user_name"
                  name="user_name"
                  type="text"
                  required
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-fg/10 bg-bg/90 px-4 py-3 text-sm text-fg placeholder-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="user_email"
                  className="block font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-muted mb-2"
                >
                  Email
                </label>
                <input
                  id="user_email"
                  name="user_email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-fg/10 bg-bg/90 px-4 py-3 text-sm text-fg placeholder-muted/50 focus:border-accent focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-widest text-muted mb-2"
                >
                  Problem or Opportunity
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Tell me about the product, problem space or role..."
                  className="w-full rounded-xl border border-fg/10 bg-bg/90 px-4 py-3 text-sm text-fg placeholder-muted/50 focus:border-accent focus:outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-2 inline-flex items-center justify-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-[0.16em] text-onaccent shadow-lg hover:bg-accent2 disabled:opacity-60 transition-all"
              >
                <Send className="h-4 w-4" />
                <span>
                  {status === "sending"
                    ? "Sending..."
                    : "Let's Build Something Meaningful."}
                </span>
              </button>

              {status === "sent" && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Message received. I will respond shortly.</span>
                </div>
              )}

              {status === "error" && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    Unable to send right now. Please email{" "}
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="underline text-fg"
                    >
                      {PROFILE.email}
                    </a>{" "}
                    directly.
                  </span>
                </div>
              )}
            </form>
          </div>
        </div>

        <footer className="mt-20 pt-8 border-t border-fg/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}. All rights reserved.
          </p>
          <p className="font-[family-name:var(--font-jetbrains)] uppercase tracking-widest text-[11px]">
            From Ideas to Intelligence
          </p>
        </footer>
      </div>
    </section>
  );
}
