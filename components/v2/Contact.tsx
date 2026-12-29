import Link from "next/link";
import { CopyEmail } from "@/components/v2/CopyEmail";
import { Fig } from "@/components/v2/Fig";
import { Foot } from "@/components/v2/Foot";
import { profile } from "@/content/profile";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";
import { bookingUrl } from "@/lib/booking";
import { cardPath, CV_URL } from "@/lib/site";

/** El final de la portada y de las páginas por puesto: el correo, el CV y los perfiles, junto al globo. */
export async function Contact({ lang, subject }: { lang: "en" | "es"; subject?: string }) {
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const c = v2.contact;
  const booking = bookingUrl();
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <span aria-hidden="true">{" \u2197\ufe0e"}</span>
    </a>
  );
  return (
    <section className="contact" id="contact" data-nav="contact">
      <div className="contact-in">
        <div className="contact-text">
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
            <Link href={cardPath(lang)}>{t(v2.card.title)}</Link>
          </p>
        </div>
        <Fig id="contacto" lang={lang} ratio={1} sizes="(min-width: 761px) 44vw, 100vw" wide />
      </div>
      <Foot lang={lang} say={t(c.offclock)} below />
    </section>
  );
}
