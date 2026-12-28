import { notes } from "@/content/notes";
import { workIds } from "@/content/projects";
import { roles } from "@/content/roles";
import { LAUNCHED, notePath, rolePath, SITE_URL, SITE_VERSION, versionPath, workPath } from "@/lib/site";

/** No sitemap until launch (404); afterwards the front page (and, when it is v2, every project, role and note) in both languages, with hreflang alternates. */
export function GET() {
  if (!LAUNCHED) return new Response("Not found", { status: 404 });
  const pages = [{ en: versionPath(SITE_VERSION, "en"), es: versionPath(SITE_VERSION, "es") }, ...(SITE_VERSION === "v2" ? [...workIds.map((id) => ({ en: workPath("en", id), es: workPath("es", id) })), ...roles.map((r) => ({ en: rolePath("en", r.slug.en), es: rolePath("es", r.slug.es) })), ...notes.map((n) => ({ en: notePath("en", n.slug.en), es: notePath("es", n.slug.es) }))] : [])];
  const urls = pages.flatMap(({ en, es }) => {
    const alt = [["en", en], ["es", es], ["x-default", en]].map(([l, p]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${p}"/>`).join("");
    return [en, es].map((p) => `<url><loc>${SITE_URL}${p}</loc>${alt}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
