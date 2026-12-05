"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import emailjs from "@emailjs/browser";
import { PROFILE } from "@/data/portfolio";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      await emailjs.sendForm("service_xfc8jnl", "template_lm4boqu", form, "JIZ8ozyqgqBX6fbJ3");
      setStatus("sent");
      form.reset();
    } catch (error) {
      console.error("Failed to send message:", error);
      setStatus("error");
    }
  };

  return (
    <>
      <form className="panel letter" onSubmit={submit}>
        <label>
          <span>Name</span>
          <input name="user_name" required autoComplete="name" />
        </label>
        <label>
          <span>Email</span>
          <input name="user_email" type="email" required autoComplete="email" />
        </label>
        <label className="wide">
          <span>The problem or opportunity</span>
          <textarea name="message" required rows={4} />
        </label>
        <div className="wide">
          <button type="submit" className="button button-primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send message"}
          </button>
        </div>
        <p role="status" className="wide">
          {status === "sent" && "Message received. Thank you!"}
          {status === "error" && <>Could not send. Please email <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>.</>}
        </p>
      </form>
      <nav className="links" aria-label="Elsewhere">
        <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={`mailto:${PROFILE.email}`}>Email</a>
        <Link href="/resume">Resume</Link>
      </nav>
      <p className="credits">© {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}</p>
    </>
  );
}
