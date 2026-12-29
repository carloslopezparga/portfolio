import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "../v2.css";
import type { ReadyAnswer } from "@/components/v2/Ask";
import { Chrome, MotionButton } from "@/components/v2/Chrome";
import { extras } from "@/components/v2/Foot";
import { BLACK } from "@/components/v2/threads/colors";
import { graphics, KEY } from "@/components/v2/threads/gpu";
import { chapters, story } from "@/content/chapters";
import { notes } from "@/content/notes";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import { roles } from "@/content/roles";
import { has, LOCALES, type L } from "@/content/types";
import { v2 } from "@/content/v2";
import { inWords } from "@/content/words";
import { hasLocale } from "@/lib/i18n";
import { cardPath, chapterPath, cvPath, dossierPath, figuresPath, fitPath, labPath, minutePath, notePath, problemsPath, questionsPath, robotsMeta, rolePath, SITE_URL, SITE_VERSION, versionPath, worksPath } from "@/lib/site";
import { experience, madeAt, partPath } from "@/lib/works";
import { sans } from "../fonts";

/**
 * Raíz de la v2, independiente de la de la v1 (app/[lang]/layout.tsx): otras fuentes, otro CSS y otro <html>.
 * Así ninguna de las dos versiones puede romper a la otra.
 */
export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: BLACK, colorScheme: "dark" };

export async function generateMetadata({ params }: LayoutProps<"/v2/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = hasLocale(lang) ? lang : "en";
  const title = `${profile.name}: ${profile.tagline[l]}`;
  const url = versionPath("v2", l);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: v2.meta.description[l],
    // mientras no sea la portada, esta versión no se indexa aunque la web esté lanzada
    robots: SITE_VERSION === "v2" ? robotsMeta : { index: false, follow: false, nocache: true },
    alternates: { canonical: url, languages: { en: versionPath("v2", "en"), es: versionPath("v2", "es"), "x-default": versionPath("v2", "en") } },
    icons: { icon: "/icon.svg" },
    openGraph: {
      type: "profile",
      url,
      title,
      description: v2.meta.description[l],
      locale: l === "en" ? "en_US" : "es_ES",
      siteName: profile.name,
      images: [{ url: `/v2/og/portada-${l}.jpg`, width: 1200, height: 630, alt: v2.meta.ogAlt[l] }],
    },
    twitter: { card: "summary_large_image", title, description: v2.meta.description[l], images: [{ url: `/v2/og/portada-${l}.jpg`, alt: v2.meta.ogAlt[l] }] },
  };
}

/**
 * Antes del primer pintado: hay JS, y qué prefiere quien visita (movimiento y ratón o dedo; mismas claves que la v1). También si las
 * figuras se quedan en imágenes: porque se pide (?foto), porque antes no pudo con ellas, por ahorro de datos o por los colores del
 * sistema, o porque no llega el JavaScript de la página. Y nada más pintar, si hay una gráfica de verdad. Con eso en <html>, el CSS
 * enseña las imágenes sin esperar a nada más.
 */
const HEAD = `(function(){var d=document.documentElement,q=location.search,s=function(k){try{return sessionStorage.getItem(k)}catch(e){}},m=s('pref:motion'),h=function(x){return matchMedia(x).matches};
d.classList.add('js');d.dataset.motion=(m==='reduce'||(m!=='full'&&h('(prefers-reduced-motion: reduce)')))?'reduce':'full';d.dataset.input=h('(hover: none), (pointer: coarse)')?'touch':'fine';
if(/[?&]foto\\b/.test(q)){d.dataset.figs='still';return}
addEventListener('error',function(e){if(/_next/.test(e.target.src)&&document.readyState!=='complete')d.dataset.figs='still'},true);if(/[?&]3d\\b/.test(q))return;
if(s('${KEY}')==='1'||(navigator.connection||{}).saveData||h('(forced-colors: active)'))d.dataset.figs='still';
else if(d.dataset.motion==='full')requestAnimationFrame(function(){setTimeout(function(){d.dataset.gpu=d.dataset.gpu||((${graphics})()?'yes':'no')})})})()`;

function person(lang: "en" | "es") {
  const job = profile.experience.find((e) => e.featured)!;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    jobTitle: job.role[lang],
    worksFor: { "@type": "Organization", name: job.company },
    description: v2.meta.description[lang],
    address: { "@type": "PostalAddress", addressLocality: "Madrid", addressCountry: "ES" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad Politécnica de Madrid" },
    knowsAbout: profile.stack.map((s) => s.label[lang]),
    sameAs: [profile.links.linkedin, profile.links.github],
  }).replace(/</g, "\\u003c");
}

/** Respuestas preparadas del agente: salen de los datos, sin IA. Cada una lleva al sitio del que habla. */
function ready(lang: "en" | "es"): ReadyAnswer[] {
  const t = (x: L) => x[lang];
  const job = experience.find((e) => e.id === "prophero")!;
  const best = work("motionforge") ?? works[0];
  const done = works.filter((w) => w.fields.includes("automation") && ["live", "done", "open"].includes(w.state)).slice(0, 4);
  return [
    { id: "prophero", q: t({ en: "What does he do at PropHero?", es: "¿Qué hace en PropHero?" }), a: `${[job.summary, job.bullets[1]].filter(has).map((x) => t(x as L)).join(" ")} [${t(story.more.prophero).replace("{n}", inWords(madeAt("prophero").length, lang))}](${partPath("prophero", lang)}).`, go: { type: "highlight", targetId: "prophero" } },
    { id: "automated", q: t({ en: "What has he automated?", es: "¿Qué ha automatizado?" }), a: done.map((w) => `${t(w.name)}: ${t(w.now)}`).join(" "), go: { type: "scroll_to", sectionId: "projects" } },
    { id: "first", q: t({ en: "Which project should I open first?", es: "¿Qué proyecto abro primero?" }), a: `${t(best.name)}. ${t(best.line)} ${t(best.now)}`, go: { type: "open_project", projectId: best.id } },
    { id: "cv", q: t({ en: "Can I see his CV?", es: "¿Puedo ver su CV?" }), a: t({ en: `Yes, [on one page](${cvPath("en")}). You can download the PDF from there too.`, es: `Sí, [en una página y en español](${cvPath("es")}). Desde ahí se descarga también el PDF, que está en inglés.` }) },
    { id: "fit", q: t({ en: "Does he fit my opening?", es: "¿Encaja en mi oferta?" }), a: t({ en: `[Paste it here](${fitPath("en")}) and you will see what it asks for, where he has done it and what is missing. The posting stays in your browser.`, es: `[Pégala aquí](${fitPath("es")}) y verás qué pide, dónde lo ha hecho y qué le falta. La oferta no sale de tu navegador.` }) },
    { id: "when", q: t({ en: "When is he available?", es: "¿Cuándo está disponible?" }), a: `${t(v2.hero.now)} ${t(v2.education.exchange)}`, go: { type: "scroll_to", sectionId: "contact" } },
    { id: "languages", q: t({ en: "Which languages does he speak?", es: "¿Qué idiomas habla?" }), a: `${profile.languages.map((x) => `${t(x.name)}: ${t(x.level)}`).join(". ")}.`, go: { type: "scroll_to", sectionId: "skills" } },
  ];
}

/** Las páginas que no son proyectos: por dónde se las conoce dentro, su dirección en este idioma y en el otro. */
function twins(lang: "en" | "es"): Record<string, [here: string, other: string]> {
  const flip = lang === "en" ? "es" : "en";
  return Object.fromEntries([
    ["projects", [worksPath(lang), worksPath(flip)]],
    ["cv", [cvPath(lang), cvPath(flip)]],
    ["dossier", [dossierPath(lang), dossierPath(flip)]],
    ["lab", [labPath(lang), labPath(flip)]],
    ["minute", [minutePath(lang), minutePath(flip)]],
    ["questions", [questionsPath(lang), questionsPath(flip)]],
    ["problems", [problemsPath(lang), problemsPath(flip)]],
    ["card", [cardPath(lang), cardPath(flip)]],
    ["figures", [figuresPath(lang), figuresPath(flip)]],
    ["fit", [fitPath(lang), fitPath(flip)]],
    ...roles.map((r) => [r.slug[lang], [rolePath(lang, r.slug[lang]), rolePath(flip, r.slug[flip])]]),
    ...notes.map((n) => [n.slug[lang], [notePath(lang, n.slug[lang]), notePath(flip, n.slug[flip])]]),
    ...chapters.map((c) => [c.slug[lang], [chapterPath(lang, c.slug[lang]), chapterPath(flip, c.slug[flip])]]),
  ]);
}

export default async function V2Layout({ children, params }: LayoutProps<"/v2/[lang]">) {
  const { lang: asked } = await params;
  // un idioma que no existe (/v2/xx) sigue necesitando <html>: la página es la que responde «no existe»
  const lang = hasLocale(asked) ? asked : "en";
  const N = v2.nav;
  const S = v2.stops;
  const nav = [
    { id: "top", label: S.top[lang] },
    { id: "profile", label: S.profile[lang], main: true },
    { id: "experience", label: S.experience[lang], main: true },
    { id: "education", label: S.education[lang], main: true },
    { id: "method", label: S.method[lang] },
    { id: "projects", label: S.projects[lang], main: true },
    { id: "skills", label: S.skills[lang], main: true },
    { id: "volunteering", label: S.volunteering[lang] },
    { id: "notes", label: S.notes[lang] },
    { id: "contact", label: S.contact[lang], main: true },
  ];
  return (
    <html lang={lang} suppressHydrationWarning className={sans.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person(lang) }} />
        <a href="#main" className="skip">
          {N.skip[lang]}
        </a>
        <MotionButton className="skip skip-2" pause={N.pause[lang]} resume={N.resume[lang]} />
        <Chrome
          lang={lang}
          name={profile.name}
          nav={nav}
          more={extras(lang)}
          answers={ready(lang)}
          twins={twins(lang)}
          t={{ main: N.main[lang], more: N.more[lang], menu: N.menu[lang], close: N.close[lang], home: N.home[lang], lang: N.lang[lang], langShort: N.langShort[lang], cv: N.cv[lang], agent: N.agent[lang] }}
        />
        {children}
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  );
}
