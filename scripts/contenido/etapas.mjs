// contenido/trayectoria/<id>.md → una etapa con página propia: PropHero, la ETSII (Chapter, en content/chapters.ts). Sin proyectos no hay página: null.
import { LEGS } from "../../content/labels.mjs";
import { Lector } from "./leer.mjs";
import { PORTADA } from "./otros.mjs";

const APARTADOS = { "Bajo el título": "lead", "La figura": "figure", "Qué hago": "part", "El recorrido": "path", Asignaturas: "subjects", "Lo que se repite": "habits", "Lo que falta": "left", "Con qué están hechos": "stack", Además: "besides" };
const VACIO = { es: "", en: "" };

export function etapa(archivo, id, texto, avisos, { proyectos, preguntas, fichas, fuera }) {
  const l = new Lector(archivo, texto, avisos);
  const { doc } = l;
  const d = l.datos(doc, { Dirección: "slug", Preguntas: "asked" });
  if (!d.slug) l.falla(doc.linea, "Falta el dato «Dirección».");
  const a = l.apartados(doc, APARTADOS);
  for (const [nombre, k] of Object.entries(APARTADOS)) if (["lead", "figure", "path"].includes(k) && !a[k]) l.falla(doc.linea, `Falta el apartado «${nombre}».`);
  const hay = (x, linea, opciones, que) => {
    if (!opciones.includes(x)) l.falla(linea, `No hay ${que} «${x}». ${l.opciones(x, opciones)}`);
    return x;
  };
  /** Un apartado con el título que se lee, sus demás datos y su párrafo de entrada. */
  const abre = (k, claves = {}) => {
    const p = a[k];
    const x = l.datos(p, { Título: "title", ...claves });
    if (!x.title) l.falla(p.linea, `Falta el dato «Título» en «${p.nombre}»: es lo que se lee en la web.`);
    return { x, title: x.title ? l.doble(x.title.valor) : VACIO };
  };
  /** «renovation-queue «Lee, y no toca»; …»: dónde se ve cada cosa, por el nombre de la decisión o del paso. */
  const seVe = (y, p) => {
    if (!y.seen) l.falla(p.linea, `Falta el dato «Se ve en» en «${p.nombre}».`);
    return (y.seen?.valor ?? "").split(/\s*;\s*/).filter(Boolean).flatMap((t) => {
      const m = /^([a-z0-9-]+)\s+«(.+)»$/.exec(t);
      if (!m) {
        l.falla(y.seen.linea, `No entiendo «${t}» en «Se ve en». Se escribe así: renovation-queue «Lee, y no toca»; leadership-brief «Nunca escribe en el original»`);
        return [["", ""]];
      }
      if (l.quitado(m[1], y.seen.linea, fuera.proyectos)) return [];
      hay(m[1], y.seen.linea, proyectos, "ningún proyecto");
      const puntos = [...(fichas[m[1]]?.choices ?? []), ...(fichas[m[1]]?.steps ?? [])].map((q) => q.name.es);
      if (fichas[m[1]]) hay(m[2], y.seen.linea, puntos, `en ${m[1]} ninguna decisión ni ningún paso`);
      return [[m[1], m[2]]];
    });
  };
  const tramos = (a.path?.partes ?? []).map((p) => ({ id: l.una({ clave: "El recorrido", valor: p.nombre, linea: p.linea }, LEGS), ask: l.uno(p) }));
  if (fuera.proyectos.length && tramos.length && !Object.values(fichas).some((w) => tramos.some((x) => x.id === w.leg))) {
    l.duda(a.path.linea, "Ninguno de sus proyectos sigue en la web: esta página tampoco sale.");
    return null;
  }
  /** Un apartado, si está y si, quitado lo que ya no sale en la web, le queda algo en la lista. */
  const con = (k, leer) => {
    const x = a[k] && leer();
    return x && x.list?.length !== 0 ? { [k]: x } : {};
  };
  return {
    id,
    slug: d.slug ? l.doble(d.slug.valor) : VACIO,
    figure: a.figure ? l.uno(a.figure) : VACIO,
    name: l.titulo(doc, true),
    lead: a.lead ? l.uno(a.lead) : VACIO,
    ...con("part", () => ({ title: abre("part").title, text: l.parejas(a.part) })),
    path: a.path
      ? { title: abre("path").title, text: l.uno(a.path), legs: tramos }
      : { title: VACIO, text: VACIO, legs: [] },
    ...con("subjects", () => {
      const { x, title } = abre("subjects", { También: "rest" });
      return {
        title,
        text: l.uno(a.subjects),
        list: a.subjects.partes.flatMap((p) => {
          const y = l.datos(p, { "Matrícula de Honor": "honours", Proyecto: "at" });
          if (!y.at) l.falla(p.linea, `Falta el dato «Proyecto» en «${p.nombre}».`);
          else if (l.quitado(y.at.valor, y.at.linea, fuera.proyectos)) return [];
          return { name: l.titulo(p), ...(y.honours && /^s[ií]$/i.test(y.honours.valor) ? { honours: true } : {}), at: y.at ? hay(y.at.valor, y.at.linea, proyectos, "ningún proyecto") : "", text: l.uno(p) };
        }),
        rest: x.rest ? l.doble(x.rest.valor) : VACIO,
      };
    }),
    ...con("habits", () => ({
      title: abre("habits").title,
      text: l.uno(a.habits),
      list: a.habits.partes
        .map((p) => {
          const y = l.datos(p, { "Se ve en": "seen" });
          return { name: l.titulo(p), text: l.uno(p), seen: seVe(y, p) };
        })
        .filter((x) => x.seen.length),
    })),
    ...con("left", () => ({ title: abre("left").title, text: l.uno(a.left) })),
    ...con("stack", () => ({ title: abre("stack").title, text: l.uno(a.stack) })),
    ...con("besides", () => ({
      title: abre("besides").title,
      list: a.besides.partes.map((p) => {
        const y = l.datos(p, { "Lleva a": "at" });
        return { text: l.uno(p), ...(y.at && !l.quitado(y.at.valor, y.at.linea, fuera.proyectos) ? { at: proyectos.includes(y.at.valor) ? y.at.valor : l.una(y.at, PORTADA) } : {}) };
      }),
    })),
    asked: (d.asked?.valor ?? "").split(/\s*,\s*/).filter(Boolean).map((x) => hay(x, d.asked.linea, preguntas, "ninguna pregunta")),
  };
}
