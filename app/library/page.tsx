import Link from "next/link";
import { redirect } from "next/navigation";

function getPlatformLibraryUrl(): string | undefined {
  const configured = process.env.ARCHIVE_PLATFORM_URL?.trim();
  if (!configured) return undefined;
  try {
    const url = new URL(configured);
    const local = process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1"].includes(url.hostname);
    if (url.protocol !== "https:" && !local) return undefined;
    return `${url.origin}/library`;
  } catch {
    return undefined;
  }
}

export default function PublicLibraryGateway() {
  const destination = getPlatformLibraryUrl();
  if (destination) redirect(destination);

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 py-16 text-white">
      <section className="w-full max-w-xl space-y-5 border border-neutral-800 bg-neutral-950 p-7 sm:p-10">
        <p className="font-mono text-[10px] tracking-[0.22em] text-neutral-500">DARK SLOTH ARCHIVE / LIBRARY GATEWAY</p>
        <h1 className="text-3xl font-semibold">The complete Library lives in The Archive Platform.</h1>
        <p className="text-sm leading-7 text-neutral-400">The public Archive presents selected publications. The full recovered-work catalogue, reading experience and participation tools are provided by The Archive Platform.</p>
        <p className="text-xs text-neutral-600">The Platform destination has not yet been configured for this website.</p>
        <Link href="/books" className="inline-flex border border-neutral-700 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-300 hover:bg-white hover:text-black">Return to public books</Link>
      </section>
    </main>
  );
}
