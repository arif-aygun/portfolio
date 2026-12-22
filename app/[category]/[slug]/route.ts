import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { livePages, parseManifest } from "@/lib/private-pages/manifest.mjs";
import manifest from "@/private-pages/pages.json";

// Yalnızca build sırasında süresi geçmemiş sayfalar üretilir; diğer her adres 404 döner.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return livePages(parseManifest(manifest), new Date()).map(({ category, slug }) => ({ category, slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const html = await readFile(join(process.cwd(), "private-pages", category, slug, "index.html"));
  return new Response(new Uint8Array(html), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer",
    },
  });
}
