import { profile, refLabels, refTone } from "@/content/profile";
import type { DomainId, Locale, RefId } from "@/content/types";
import { brandOf, logoSrc } from "@/lib/assets";
import { brandStyle } from "@/lib/brand";
import { copy } from "@/lib/copy";
import { netLayout } from "@/lib/graph";
import { stackColor, type GlyphName } from "@/components/ui/icons";
import { SectionHeader } from "./SectionHeader";
import { SkillsGraph, type GraphRef, type GraphSkill } from "./SkillsGraph";

/** Where a node's click leads: its card elsewhere on the page. */
const CARD: Partial<Record<RefId, string>> = { giti: "upm", cs50: "cs50" };
const GLYPH: Partial<Record<RefId, GlyphName>> = {
  "job-hunt-copilot": "briefcase",
  "mail-autopilot": "mail",
  "cooling-agent": "fan",
  "cs50-ai": "chip",
  "this-site": "globe",
};

/**
 * The order of the domains' columns in the network, front to back, as a
 * forward pass reads: automation (the cyan the signal runs on) nearest, AI
 * (the orange it ends in) last, next to the projects, so the orange is not
 * the largest thing in front. The two columns of three are not side by side
 * (their two-line labels would meet on a narrow desktop). Any other domain
 * goes after these.
 */
const NET_ORDER: DomainId[] = ["automation", "software", "data", "ops", "ai"];
/** A label this long wraps to two lines: it goes at the bottom of its column, where nothing is under it. */
const LONG = 16;
const rank = (d: DomainId) => (NET_ORDER.includes(d) ? NET_ORDER.indexOf(d) : NET_ORDER.length);

export async function Skills({ lang }: { lang: Locale }) {
  const t = copy.skills;
  const domainLabel = Object.fromEntries(profile.domains.map((d) => [d.id, d.label[lang]])) as Record<string, string>;
  const skills: GraphSkill[] = profile.stack.map((s) => ({
    id: s.id,
    label: s.label[lang],
    domain: s.domain,
    domainLabel: domainLabel[s.domain],
    color: stackColor(s.id),
    usedIn: s.usedIn.map((u) => (typeof u === "string" ? { id: u, w: 1 } : { id: u.id, w: u.w })),
  }));
  const projectIds = profile.projects.map((p) => p.id as RefId);
  const workIds = profile.experience.map((e) => e.id as RefId);
  const refIds = (Object.keys(refLabels) as RefId[]).filter((id) => skills.some((s) => s.usedIn.some((u) => u.id === id)));
  // the network's three layers: skills (a column per domain), then projects (and this site), then jobs and studies
  const columns = [...profile.domains]
    .sort((a, b) => rank(a.id) - rank(b.id))
    .map((d) =>
      skills
        .filter((s) => s.domain === d.id)
        .sort((a, b) => Number(a.label.length > LONG) - Number(b.label.length > LONG))
        .map((s) => s.id as string),
    )
    .filter((c) => c.length);
  const outputs = [...workIds, ...refIds.filter((id) => id === "giti" || id === "cs50")].filter((id) => refIds.includes(id));
  const layout = netLayout([columns, refIds.filter((id) => !outputs.includes(id)), outputs]);
  const refs: GraphRef[] = await Promise.all(
    refIds.map(async (id) => {
      const tone = refTone[id];
      const kind = projectIds.includes(id) ? "project" : workIds.includes(id) ? "work" : id === "giti" || id === "cs50" ? "study" : "other";
      return {
        id,
        label: refLabels[id][lang],
        kindLabel: kind === "work" ? copy.experience.title[lang] : kind === "study" ? copy.education.title[lang] : kind === "project" ? copy.projects.title[lang] : t.site[lang],
        logo: "brand" in tone ? logoSrc(tone.brand.logo) : null,
        monogram: "brand" in tone ? tone.brand.monogram : null,
        glyph: GLYPH[id] ?? null,
        domain: "domain" in tone ? tone.domain : null,
        brand: "brand" in tone ? brandStyle(await brandOf(tone.brand)) : null,
        card: kind === "work" || kind === "project" ? id : (CARD[id] ?? null),
      };
    }),
  );

  return (
    // (the network sways: at the ends of its swing its outer nodes reach past the column, and on a narrow desktop past the screen's edge)
    <section id="skills" className="section section-alt overflow-x-clip">
      <SectionHeader
        eyebrow={t.eyebrow[lang]}
        title={t.title[lang]}
        intro={
          <>
            <span className="touch:hidden">{t.intro[lang]}</span>
            <span className="hidden touch:inline">{t.introTouch[lang]}</span>
          </>
        }
      />
      <div className="wrap mt-10 md:mt-12">
        <SkillsGraph skills={skills} refs={refs} layout={layout} labels={{ usedIn: t.usedIn[lang], uses: t.uses[lang], close: copy.projects.close[lang], tour: t.title[lang] }} />

        <div className="mt-6">
          <p className="mono-label">{t.languages[lang]}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {profile.languages.map((l) => (
              <li key={l.id} data-target-id={`lang-${l.id}`} className="chip">
                <span className="font-semibold">{l.name[lang]}</span>
                <span className="text-muted">{l.level[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
