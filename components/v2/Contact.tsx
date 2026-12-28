import { MotionButton } from "@/components/v2/Chrome";
import { CopyEmail } from "@/components/v2/CopyEmail";
import { profile } from "@/content/profile";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";
import { bookingUrl } from "@/lib/booking";
import { CV_URL, LAUNCHED, versionPath } from "@/lib/site";
import { today } from "@/lib/today";

/** El final de la portada y de las páginas por puesto: el correo, el CV y los perfiles, junto al globo. */
export async function Contact({ lang, subject }: { lang: "en" | "es"; subject?: string }) {
  const year = new Date(await today()).getUTCFullYear();
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const c = v2.contact;
  const booking = bookingUrl();
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
  return (
    <section className="contact" id="contact" data-stop="contacto" data-nav="contact">
      <div className="contact-in">
        <h2 className="big">{t(c.title)}</h2>
        <p className="lead">{t(c.text)}</p>
        <a href={`mailto:${p.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`} className="mail">
          {p.email}
        </a>
        <div className="acts">
          <CopyEmail email={p.email} copy={t(c.copy)} copied={t(c.copied)} />
          {booking ? (
            <a href={booking} target="_blank" rel="noreferrer" className="btn-2" data-target-id="booking">
              {t(c.book)}
            </a>
          ) : null}
          <a href={CV_URL} download className="btn-2">
            {t(v2.nav.cv)}
          </a>
        </div>
        <p className="links">
          {link(p.links.linkedin, "LinkedIn")}
          {link(p.links.github, "GitHub")}
        </p>
      </div>
      <footer data-foot="">
        <p>
          © {year} {p.name}. {t(c.offclock)}
        </p>
        <p>
          <MotionButton pause={t(v2.nav.pause)} resume={t(v2.nav.resume)} />
          {LAUNCHED ? null : <a href={versionPath("v1", lang)}>{t(v2.nav.other)}</a>}
        </p>
      </footer>
    </section>
  );
}
