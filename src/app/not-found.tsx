import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[var(--ink)] text-[var(--screen)] flex flex-col items-center justify-center p-8 text-center">
      <p className="text-[var(--projector)] font-sans text-sm font-bold uppercase tracking-[0.35em] mb-4">
        404 / Scene Not Found
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-4">
        Lost in the Projection Room
      </h1>
      <p className="text-[var(--fog)] max-w-md mb-8 font-sans">
        This one got cut. It is not in the final print and there is no negative to go back to.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center justify-center px-6 py-3 border border-[var(--projector)] text-[var(--projector)] hover:bg-[var(--projector)] hover:text-[var(--ink)] transition-colors duration-200 font-sans text-sm font-semibold uppercase tracking-[0.12em]"
      >
        Back to reel one
      </Link>
    </main>
  );
}
