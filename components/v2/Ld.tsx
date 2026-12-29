import { profile } from "@/content/profile";
import { SITE_URL } from "@/lib/site";

/** Datos estructurados de una página de dentro: qué es, de quién y qué imagen lleva. Para buscadores, cuando la web se lance. */
export function Ld({ type, name, description, path, image, lang, date }: { type: "CreativeWork" | "Article" | "WebPage"; name: string; description: string; path: string; image: string; lang: "en" | "es"; date?: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": type,
    ...(type === "Article" ? { headline: name, datePublished: date } : { name }),
    description,
    url: SITE_URL + path,
    image: SITE_URL + image,
    inLanguage: lang,
    author: { "@type": "Person", name: profile.name, url: SITE_URL },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
