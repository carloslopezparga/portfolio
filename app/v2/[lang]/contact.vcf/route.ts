import { profile } from "@/content/profile";
import { LOCALES } from "@/content/types";
import { hasLocale } from "@/lib/i18n";
import { SITE_URL, versionPath } from "@/lib/site";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

/** El contacto, para guardarlo en la agenda. Solo lo que ya es público en la web: ni teléfono ni dirección. */
export async function GET(_: Request, { params }: RouteContext<"/v2/[lang]/contact.vcf">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return new Response("Not found", { status: 404 });
  const p = profile;
  const [first, ...rest] = p.name.split(" ");
  const job = p.experience.find((e) => e.featured)!;
  const safe = (x: string) => x.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${safe(rest.join(" "))};${safe(first)};;;`,
    `FN:${safe(p.name)}`,
    `TITLE:${safe(job.role[lang])}`,
    `ORG:${safe(job.company)}`,
    `EMAIL;TYPE=INTERNET:${p.email}`,
    `URL:${new URL(versionPath("v2", lang), SITE_URL).href}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${p.links.linkedin}`,
    `X-SOCIALPROFILE;TYPE=github:${p.links.github}`,
    `NOTE:${safe(p.tagline[lang])}`,
    "END:VCARD",
  ];
  // sin «attachment»: así el iPhone abre la ficha del contacto en vez de guardar un archivo
  return new Response(`${lines.join("\r\n")}\r\n`, { headers: { "Content-Type": "text/vcard; charset=utf-8", "Content-Disposition": 'inline; filename="carlos-lopez-parga.vcf"' } });
}
