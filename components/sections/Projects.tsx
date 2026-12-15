import { profile } from "@/content/profile";
import { has, type Locale, type Project } from "@/content/types";
import { photoSrc, readDemo } from "@/lib/assets";
import { copy, mediaLabels } from "@/lib/copy";
import { formatMonth } from "@/lib/i18n";
import { mediaFor, projectFile, projectFormats, projectLoop } from "@/lib/media";
import { isSkill, metricSuffix } from "@/lib/metrics";
import { hasScene } from "@/components/projects/scenes";
import { ProjectsShowcase } from "@/components/projects/ProjectsShowcase";
import type { ProjectDemo, ProjectLabels, ProjectView, ProjectVisual } from "@/components/projects/types";
import { SectionHeader } from "./SectionHeader";

/** What the top of a project's card shows, with its files found on disk (a video whose files are missing is left out). */
async function visualOf(p: Project, lang: Locale): Promise<ProjectVisual> {
  const s = p.showcase;
  if (s?.kind === "formats") {
    const clips = await projectFormats(p.id, s.items.map((f) => f.id));
    const items = s.items.filter((f) => clips[f.id]).map((f) => ({ id: f.id, name: f.name[lang], text: f.text[lang], ...clips[f.id] }));
    if (items.length) return { kind: "formats", start: s.start, items };
  } else if (s?.kind === "loop") {
    const clip = await projectLoop(p.id);
    if (clip?.mp4 && clip.poster) return { kind: "loop", mp4: clip.mp4, poster: clip.poster, text: s.text[lang] };
  } else if (s?.kind === "film") {
    const poster = await projectFile(p.id, "film.poster.webp");
    if (poster) return { kind: "film", src: s.src, page: s.page, duration: s.duration, poster, text: s.text[lang] };
  } else if (s?.kind === "stages") {
    return { kind: "stages", steps: s.steps.map((x) => x[lang]), to: s.to[lang] };
  } else if (s?.kind === "prompt") {
    return { kind: "prompt", question: s.question[lang], tools: s.tools };
  }
  return hasScene(p.id) ? { kind: "scene" } : null;
}

function demoOf(p: Project): ProjectDemo | null {
  if (p.demo?.kind === "terminal") {
    const script = readDemo(p.demo.file);
    return script ? { kind: "terminal", script } : null; // no recorded run → no demo
  }
  if (p.demo?.kind === "mail-flow") return { kind: "mail" };
  if (p.demo?.kind === "cooling") return { kind: "cooling" };
  return null;
}

export async function Projects({ lang }: { lang: Locale }) {
  const t = copy.projects;
  const media = await Promise.all(profile.projects.map((p) => mediaFor("projects", p.id, lang)));
  const visuals = await Promise.all(profile.projects.map((p) => visualOf(p, lang)));
  const items: ProjectView[] = profile.projects.map((p, i) => ({
    id: p.id,
    domain: p.domain,
    tier: p.tier ?? "more",
    name: p.name[lang],
    kicker: p.kicker?.[lang] ?? null,
    oneLiner: p.oneLiner[lang],
    status: p.status === "done" && p.date ? `${copy.status.done[lang]} · ${formatMonth(p.date, lang)}` : copy.status[p.status][lang],
    problem: p.problem[lang],
    built: p.built[lang],
    next: has(p.next) ? p.next[lang] : null,
    caveat: p.caveat?.[lang] ?? null,
    highlights: p.highlights?.[lang] ?? [],
    stack: p.stack.map((ref) => {
      if (!isSkill(ref)) return { id: null, label: ref.label, domain: null };
      const s = profile.stack.find((x) => x.id === ref)!;
      return { id: ref, label: s.label[lang], domain: s.domain };
    }),
    metrics: (p.metrics ?? []).map((m) => ({ value: m.value, decimals: m.decimals ?? 0, prefix: m.prefix ?? "", suffix: metricSuffix(m, lang), label: m.label[lang] })),
    metricsNote: p.metricsNote?.[lang] ?? null,
    repo: p.repo?.public ? p.repo.url : null,
    site: p.site ? { url: p.site.url, label: p.site.label[lang] } : null,
    visual: visuals[i],
    demo: demoOf(p),
    screenshot: p.screenshot ? photoSrc(p.screenshot) : null,
    media: media[i],
  }));

  const labels: ProjectLabels = {
    featured: t.featured[lang],
    more: t.more[lang],
    formats: t.formats[lang],
    format: t.format[lang],
    play: t.play[lang],
    pause: t.pause[lang],
    watch: t.watch[lang],
    filmPage: t.filmPage[lang],
    case: t.case[lang],
    newTab: t.newTab[lang],
    close: t.close[lang],
    problem: t.problem[lang],
    built: t.built[lang],
    highlights: t.highlights[lang],
    next: t.next[lang],
    caveat: t.caveat[lang],
    figures: t.figures[lang],
    stack: t.stack[lang],
    illustrative: t.illustrative[lang],
    realFlow: t.realFlow[lang],
    animated: t.animated[lang],
    ask: t.ask[lang],
    media: mediaLabels(lang),
    mail: {
      gmail: t.mail.gmail[lang],
      claude: t.mail.claude[lang],
      digest: t.mail.digest[lang],
      inbox: t.mail.inbox[lang],
      search: t.mail.search[lang],
      telegram: t.mail.telegram[lang],
      tailored: t.mail.tailored[lang],
      building: t.mail.building[lang],
      steps: t.mail.steps[lang] as [string, string, string, string],
    },
    cooling: {
      illustrative: t.illustrative[lang],
      x: t.cooling.x[lang],
      y: t.cooling.y[lang],
      baseline: t.cooling.baseline[lang],
      best: t.cooling.best[lang],
      gen: "GEN",
    },
  };

  return (
    <section id="projects" className="section">
      <SectionHeader eyebrow={t.eyebrow[lang]} title={t.title[lang]} intro={t.intro[lang]} />
      <div className="mt-12 md:mt-14">
        <ProjectsShowcase lang={lang} items={items} labels={labels} />
      </div>
    </section>
  );
}
