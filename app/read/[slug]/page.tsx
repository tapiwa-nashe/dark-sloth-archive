import Link from "next/link";

type Props = { params: Promise<{ slug: string }> };

function getPlatformReaderUrl(slug: string): string {
  const configured = process.env.ARCHIVE_PLATFORM_URL?.trim() || (process.env.NODE_ENV === "development" ? "http://localhost:3004" : "");
  if (!configured || !slug || slug.length > 200 || slug.includes("/")) return "";
  try {
    const url = new URL(configured);
    const local = process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1"].includes(url.hostname);
    if (url.protocol !== "https:" && !local) return "";
    return `${url.origin}/read/${encodeURIComponent(slug)}`;
  } catch { return ""; }
}

export default async function PublicReadingGate({ params }: Props) {
  const { slug } = await params;
  const readerUrl = getPlatformReaderUrl(slug);
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 py-16 text-white">
      <section className="w-full max-w-2xl space-y-5 border border-neutral-800 bg-neutral-950 p-7 sm:p-10">
        <p className="font-mono text-[10px] tracking-[0.24em] text-neutral-500">DARK SLOTH ARCHIVE / READING ACCESS</p>
        <h1 className="text-3xl font-semibold">Continue in The Archive Platform</h1>
        <p className="text-sm leading-7 text-neutral-300">The public Archive introduces selected publications and provides access to the complete Library catalogue. Reading, progress and participation take place in The Archive Platform.</p>
        <p className="text-xs text-neutral-600">BOOK RECORD · {slug}</p>
        {readerUrl ? <a href={readerUrl} className="inline-flex border border-white/40 px-5 py-3 text-xs font-semibold uppercase tracking-wider">Open the reader ↗</a> : <p className="text-xs text-neutral-500">The Platform reader destination is not configured for this website.</p>}
        <div className="flex flex-wrap gap-5 pt-2">
          <Link href="/books" className="text-xs uppercase tracking-wider text-neutral-400 underline underline-offset-4">Return to public books</Link>
          <Link href="/" className="text-xs uppercase tracking-wider text-neutral-400 underline underline-offset-4">Return to Archive</Link>
        </div>
      </section>
    </main>
  );
}
