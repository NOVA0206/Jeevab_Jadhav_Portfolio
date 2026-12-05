import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Shippori_Mincho, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/data/portfolio";

const title = Dela_Gothic_One({
  subsets: ["latin"],
  variable: "--font-title",
  weight: "400",
  display: "swap",
});

const body = Zen_Kaku_Gothic_New({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

const serif = Shippori_Mincho({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["500", "700"],
  display: "swap",
});

// Applies the saved (or system) theme before first paint to avoid a flash
const themeScript = `try{var t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark")`;

// On the story page, hold the loading screen from the very first paint. Without scripts it never appears.
// If the app itself cannot start (a script fails, or nothing has run after a long wait) it lifts, leaving
// the written story; once the app is running it manages the screen itself
const openingScript = `if(location.pathname==="/"){(function(){var d=document.documentElement;history.scrollRestoration="manual";d.dataset.boot="loading";function lift(){if(!d.dataset.app&&d.dataset.boot==="loading")d.dataset.boot="live"}addEventListener("error",function(e){if(e.target&&e.target.tagName==="SCRIPT")lift()},true);setTimeout(lift,40000)})()}`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Jeevan Jadhav | AI Technical Product Manager & AI Product Builder",
  description:
    "Portfolio of Jeevan Jadhav, AI Technical Product Manager building intelligent products at the intersection of artificial intelligence, product strategy and engineering.",
  keywords: [
    "Jeevan Jadhav",
    "Jeevan Ramesh Jadhav",
    "AI Technical Product Manager",
    "AI Product Builder",
    "DealCollab",
    "DealZebra",
    "Product Strategy",
    "RAG",
    "LLM",
    "Pune",
  ],
  authors: [{ name: PROFILE.name }],
  openGraph: {
    title: "Jeevan Jadhav | AI Technical Product Manager & AI Product Builder",
    description:
      "Portfolio of Jeevan Jadhav, AI Technical Product Manager building intelligent products at the intersection of artificial intelligence, product strategy and engineering.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jeevan Jadhav | AI Technical Product Manager & AI Product Builder",
    description:
      "Portfolio of Jeevan Jadhav, AI Technical Product Manager building intelligent products at the intersection of artificial intelligence, product strategy and engineering.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    jobTitle: PROFILE.shortTitle,
    description: PROFILE.positioning,
    email: `mailto:${PROFILE.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    sameAs: [PROFILE.linkedin, PROFILE.github],
  };

  return (
    <html
      lang="en"
      className={`${title.variable} ${body.variable} ${serif.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + ";" + openingScript }} />
        {/* the one picture Episode 01 needs first, fetched the same way the 3D loader asks for it */}
        <link rel="preload" as="image" href="/anime/hero-wave.webp" crossOrigin="anonymous" fetchPriority="high" />
      </head>
      <body className="bg-bg text-fg antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
