import { notFound } from "next/navigation";
import { Suspense } from "react";
import { profile, SECTIONS, sectionLabels } from "@/content/profile";
import { AgentHost } from "@/components/agent/AgentHost";
import { Hero } from "@/components/hero/Hero";
import { MotionToggle } from "@/components/hero/MotionToggle";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { HowIWork } from "@/components/sections/HowIWork";
import { Now } from "@/components/sections/Now";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Volunteering } from "@/components/sections/Volunteering";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { PaletteLauncher } from "@/components/site/PaletteLauncher";
import { UIActionHost } from "@/components/site/UIActionHost";
import { Toaster } from "@/components/ui/Toaster";
import { bookingUrl } from "@/lib/booking";
import { copy } from "@/lib/copy";
import { hasLocale } from "@/lib/i18n";
import { CV_URL } from "@/lib/site";
import { today } from "@/lib/today";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const now = new Date(await today());
  const booking = bookingUrl();
  const sections = SECTIONS.map((id) => ({ id, label: sectionLabels[id][lang] }));
  const p = copy.palette;

  return (
    <>
      <a href="#now" className="skip-link">
        {copy.nav.skip[lang]}
      </a>
      {/* WCAG 2.2.2: hidden like the skip link, until the keyboard reaches it */}
      <MotionToggle pause={copy.hero.pause[lang]} resume={copy.hero.resume[lang]} />
      <Header
        lang={lang}
        initials={profile.initials}
        cv={CV_URL}
        nav={sections.filter((s) => s.id !== "top" && s.id !== "now")}
        labels={{
          cv: copy.hero.cvShort[lang],
          command: copy.nav.command[lang],
          menu: copy.nav.menu[lang],
          lang: p.lang[lang],
          dark: copy.nav.dark[lang],
          light: copy.nav.light[lang],
          top: copy.nav.top[lang],
          main: copy.nav.main[lang],
        }}
      />
      <main>
        <Hero lang={lang} />
        {/* Each section is its own Suspense boundary, so React hydrates them in
            separate tasks (the main thread gets breathing room on phones). */}
        <Suspense fallback={null}>
          <Now lang={lang} now={now} />
        </Suspense>
        <Suspense fallback={null}>
          <Experience lang={lang} now={now} />
        </Suspense>
        <Suspense fallback={null}>
          <Education lang={lang} now={now} />
        </Suspense>
        <Suspense fallback={null}>
          <HowIWork lang={lang} />
        </Suspense>
        <Suspense fallback={null}>
          <Projects lang={lang} />
        </Suspense>
        <Suspense fallback={null}>
          <Skills lang={lang} />
        </Suspense>
        <Suspense fallback={null}>
          <Volunteering lang={lang} />
        </Suspense>
        <Suspense fallback={null}>
          <Contact lang={lang} />
        </Suspense>
      </main>
      <Footer lang={lang} year={now.getUTCFullYear()} />

      <UIActionHost booking={booking} />
      <AgentHost lang={lang} />
      <PaletteLauncher
        lang={lang}
        sections={sections}
        email={profile.email}
        booking={!!booking}
        labels={{
          title: p.title[lang],
          placeholder: p.placeholder[lang],
          search: p.search[lang],
          empty: p.empty[lang],
          footer: p.footer[lang],
          navigate: p.navigate[lang],
          actions: p.actions[lang],
          prefs: p.prefs[lang],
          ask: p.ask[lang],
          book: p.book[lang],
          cv: p.cv[lang],
          copyEmail: p.copyEmail[lang],
          copied: copy.contact.copied[lang],
          lang: p.lang[lang],
          theme: p.theme[lang],
          pauseMotion: copy.hero.pause[lang],
          resumeMotion: copy.hero.resume[lang],
          close: copy.nav.close[lang],
        }}
      />
      <Toaster />
    </>
  );
}
