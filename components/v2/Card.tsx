"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { qrPath } from "@/lib/qr";
import { Pick } from "./demos/kit";
import { PrintButton } from "./PrintButton";
import { CARD, useShrink } from "./shrink";

interface Props {
  name: string;
  line: string;
  reach: { label: string; href: string }[];
  /** las páginas que puede abrir el código */
  doors: { id: string; label: string; url: string }[];
  vcard: string;
  t: Record<"opens" | "save" | "share" | "copy" | "copied" | "print" | "how" | "code" | "front" | "back", string>;
}

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const never = () => () => {};
/** Cuántas caben en un A4. */
const PER_SHEET = 10;

export default function Card({ name, line, reach, doors, vcard, t }: Props) {
  const [id, setId] = useState(doors[0].id);
  const [ok, setOk] = useState(false);
  const wait = useRef(0);
  const [box, fit] = useShrink<HTMLDivElement>(".face", CARD);
  const door = doors.find((d) => d.id === id)!;
  const code = useMemo(() => qrPath(door.url), [door.url]);
  const shares = useSyncExternalStore(never, () => typeof navigator.share === "function", () => false);

  // en el móvil es para enseñarla: que la pantalla no se apague mientras otro la escanea
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const hold = () => {
      if (document.visibilityState === "visible")
        navigator.wakeLock.request("screen").then(
          (x) => (gone ? void x.release() : (lock = x)),
          () => {},
        );
    };
    hold();
    document.addEventListener("visibilitychange", hold);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", hold);
      void lock?.release();
    };
  }, []);
  useEffect(() => () => window.clearTimeout(wait.current), []);

  const pass = () => {
    if (shares) return void navigator.share({ title: name, url: door.url }).catch(() => {});
    navigator.clipboard?.writeText(door.url).then(
      () => {
        setOk(true);
        window.clearTimeout(wait.current);
        wait.current = window.setTimeout(() => setOk(false), 2200);
      },
      () => {},
    );
  };
  // el código se dibuja una vez y las demás lo repiten; en blanco y negro puro, que es como mejor se lee
  const mark = (label?: string, whole?: boolean): ReactNode => (
    <svg viewBox={`-4 -4 ${code.n + 8} ${code.n + 8}`} className="qr" shapeRendering="crispEdges" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <path fill="#fff" d={`M-4-4h${code.n + 8}v${code.n + 8}H-4z`} />
      {whole ? <path id="qr-code" d={code.d} /> : <use href="#qr-code" />}
    </svg>
  );
  const front = (
    <div className="face face-front">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/v2/papel/tarjeta.jpg" alt="" width={1020} height={660} fetchPriority="low" decoding="async" />
        <b>{name}</b>
        <span>{line}</span>
      </div>
    </div>
  );
  const back = (label?: string) => (
    <div className="face face-back">
      <div>
        <div>
          <b>{name}</b>
          <ul>
            {reach.map((r) => (
              <li key={r.href}>{r.label}</li>
            ))}
          </ul>
          <p>{bare(door.url)}</p>
        </div>
        {mark(label)}
      </div>
    </div>
  );

  return (
    <section className="try kard" aria-labelledby="card-opens">
      <div className="try-side">
        <h2 id="card-opens">{t.opens}</h2>
        <Pick label={t.opens} hidden options={doors.map((d) => [d.id, d.label] as const)} value={id} onChange={setId} />
        <div className="kard-code">{mark(t.code.replace("{x}", bare(door.url)), true)}</div>
        <p className="acts">
          <a href={vcard} className="btn">
            {t.save}
          </a>
          <button type="button" className="btn-txt" onClick={pass}>
            <span aria-live="polite">{ok ? t.copied : shares ? t.share : t.copy}</span>
          </button>
          <PrintButton className="btn-txt">{t.print}</PrintButton>
        </p>
        <p className="fine">{t.how}</p>
        {/* lo mismo que lleva la tarjeta, a un tamaño que se pueda tocar: en el dibujo es solo texto */}
        <ul className="kard-reach">
          {[...reach, { label: bare(door.url), href: door.url }].map((r) => (
            <li key={r.href}>
              <a href={r.href}>{r.label}</a>
            </li>
          ))}
        </ul>
      </div>
      <div className="try-out faces" ref={box} {...fit}>
        <figure>
          {front}
          <figcaption>{t.front}</figcaption>
        </figure>
        <figure>
          {back(t.code.replace("{x}", bare(door.url)))}
          <figcaption>{t.back}</figcaption>
        </figure>
      </div>
      {/* para imprimir: una página de anversos y otra de reversos, con las marcas de corte */}
      {[front, back()].map((face, k) => (
        <div key={k} className="tens" aria-hidden="true">
          <svg viewBox="0 0 210 297">
            <path d="M20 3v5M105 3v5M190 3v5M20 289v5M105 289v5M190 289v5M12 11h5M12 66h5M12 121h5M12 176h5M12 231h5M12 286h5M193 11h5M193 66h5M193 121h5M193 176h5M193 231h5M193 286h5" fill="none" stroke="#000" strokeWidth="0.15" />
          </svg>
          {Array.from({ length: PER_SHEET }, (_, i) => (
            <div key={i}>{face}</div>
          ))}
        </div>
      ))}
    </section>
  );
}
