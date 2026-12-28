import { chapters } from "@/content/chapters";
import { notes } from "@/content/notes";
import { workIds } from "@/content/projects";
import { roles } from "@/content/roles";
import { cardPath, chapterPath, cvPath, dossierPath, figuresPath, fitPath, labPath, LAUNCHED, minutePath, notePath, problemsPath, questionsPath, rolePath, SITE_URL, SITE_VERSION, versionPath, workPath, worksPath } from "@/lib/site";

/** No sitemap until launch (404); afterwards the front page (and, when it is v2, the CV, the figures, the fit page and every project, role, note and chapter) in both languages, with hreflang alternates. */
export function GET() {
  if (!LAUNCHED) return new Response("Not found", { status: 404 });
  const both = (path: (lang: "en" | "es") => string) => ({ en: path("en"), es: path("es") });
  const inner = [worksPath, cvPath, minutePath, questionsPath, problemsPath, dossierPath, labPath, cardPath, figuresPath, fitPath, ...workIds.map((id) => (l: "en" | "es") => workPath(l, id)), ...roles.map((r) => (l: "en" | "es") => rolePath(l, r.slug[l])), ...notes.map((n) => (l: "en" | "es") => notePath(l, n.slug[l])), ...chapters.map((c) => (l: "en" | "es") => chapterPath(l, c.slug[l]))];
  const pages = [both((l) => versionPath(SITE_VERSION, l)), ...(SITE_VERSION === "v2" ? inner.map(both) : [])];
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
