"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, FileText } from "lucide-react";
import { CHAPTERS } from "@/data/portfolio";
import { ThemeToggle } from "@/components/anime/ThemeToggle";

interface NavbarProps {
  activeChapter: number;
  onNavigate: (id: string) => void;
}

const NAV_ITEMS = CHAPTERS.filter((c) => c.id !== "value");

export default function SiteNavbar({ activeChapter, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "py-3 px-4 md:px-8" : "py-5 px-4 md:px-8"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`mx-auto max-w-6xl flex items-center justify-between rounded-full px-5 py-2.5 transition-all duration-500 border ${
          scrolled
            ? "bg-bg/85 border-fg/10 shadow-lg backdrop-blur-md"
            : "bg-bg/40 border-fg/5 backdrop-blur-sm"
        }`}
      >
        <button
          type="button"
          onClick={() => handleLinkClick("entry")}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
          aria-label="Jeevan Jadhav — Return to top"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-accent shadow-lg transition-transform duration-300 group-hover:scale-125" />
          <span className="font-[family-name:var(--font-syne)] text-sm font-bold tracking-[0.18em] text-fg uppercase">
            Jeevan Jadhav
          </span>
        </button>

        <ul className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const chapterIndex = CHAPTERS.findIndex((c) => c.id === item.id);
            const isActive = activeChapter === chapterIndex;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors duration-200 rounded-full ${
                    isActive
                      ? "text-fg"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-full bg-fg/10 border border-fg/10"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{item.navLabel}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link
            href="/resume"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-accent transition-all duration-300 hover:bg-accent hover:text-onaccent"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Resume</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-full p-2 text-fg hover:bg-fg/10 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mt-3 mx-auto max-w-6xl rounded-2xl bg-surface/95 border border-fg/10 p-5 backdrop-blur-xl shadow-2xl"
          >
            <ul className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(item.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-fg hover:bg-fg/5 transition-colors"
                  >
                    <span>{item.navLabel}</span>
                    <span className="font-[family-name:var(--font-jetbrains)] text-xs text-accent">
                      {item.number}
                    </span>
                  </button>
                </li>
              ))}
              <li className="pt-2 border-t border-fg/10">
                <Link
                  href="/resume"
                  onClick={() => setMobileOpen(false)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-onaccent"
                >
                  <FileText className="h-4 w-4" />
                  <span>View Resume</span>
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
