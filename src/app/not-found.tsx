import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg text-fg flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono-tech text-xs uppercase tracking-[0.26em] text-accent">
        404 · Coordinates Not Found
      </p>
      <h1 className="mt-4 font-display text-4xl sm:text-6xl font-extrabold">
        Lost Between Episodes
      </h1>
      <p className="mt-4 max-w-md text-sm text-muted">
        The route you requested does not exist. Return to the main narrative.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-none bg-accent px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-onaccent hover:bg-accent2 transition-colors"
      >
        Return to Entry
      </Link>
    </div>
  );
}
