// contenido/proyectos/<id>.md → la ficha de un proyecto (Work, en content/projects/types.ts).
import { AREAS, FIELDS, LEGS, MADE_AT, STATES } from "../../content/labels.mjs";
import { Lector } from "./leer.mjs";

const DATOS = {
  Estado: "state",
  Dónde: "where",
  "Hecho en": "place",
  Temas: "fields",
  Tramo: "leg",
  Empezó: "from",
  Terminó: "to",
  Cuándo: "when",
  "Tipo de problema": "area",
  "En vez de «Antes»": "askBefore",
  "En vez de «Ahora»": "askNow",
  "Hecho con": "stack",
  "Se hará con": "planned",
  Demo: "demo",
};
const APARTADOS = {
  "En una frase": "line",
  "Lo que diría quien tiene el problema": "pain",
  Antes: "before",
  Ahora: "now",
  "El problema": "problem",
  "Lo que construí": "built",
  "Mi parte": "role",
  "Cómo funciona": "steps",
  "Decisiones que lo explican": "choices",
  "En cifras": "figures",
  "Lo que no hace": "limits",
  "Lo siguiente": "next",
  Enlaces: "links",
  Capturas: "shots",
  "La figura": "figure",
};
const ENLACES = { Web: "site", Demo: "demo", Vídeo: "film", Código: "code" };
/** Sin esto no hay ficha */
const HACE_FALTA = { state: "Estado", where: "Dónde", place: "Hecho en", fields: "Temas" };
const SIN_ESTO_NO = { line: "En una frase", before: "Antes", now: "Ahora", problem: "El problema", built: "Lo que construí", steps: "Cómo funciona", choices: "Decisiones que lo explican", figure: "La figura" };

/** El nombre de una captura que ya está donde la busca la web. Las recién arrastradas a la ficha las prepara el robot (capturas.mjs). */
export const preparada = (direccion) => /(?:^|\/)public\/v2\/capturas\/[a-z0-9-]+\/([a-z0-9-]+)\.webp$/.exec(direccion ?? "")?.[1];

/** `demos`: los nombres de las que hay. El orden de las claves es el de la ficha de siempre. */
export function proyecto(archivo, id, texto, avisos, { demos }) {
  const l = new Lector(archivo, texto, avisos);
  const { doc } = l;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) l.falla(1, `El nombre del archivo es la dirección de la página: solo minúsculas, números y guiones, como weekly-report.md`);
  if (!doc.nombre) l.falla(1, "Falta el nombre del proyecto: la primera línea, con una almohadilla (# Nombre)");
  const d = l.datos(doc, DATOS);
  if (doc.trozos.length) l.falla(doc.trozos[0].linea, `Este texto está suelto, antes del primer apartado: «${doc.trozos[0].texto.slice(0, 60)}»`);
  const a = l.apartados(doc, APARTADOS);
  for (const [k, nombre] of Object.entries(HACE_FALTA)) if (!d[k]) l.falla(doc.linea, `Falta el dato «${nombre}» en la lista de arriba.`);
  if (!d.stack && !d.planned) l.falla(doc.linea, "Falta «Hecho con» en la lista de arriba (o «Se hará con», si todavía es un diseño).");
  for (const [k, nombre] of Object.entries(SIN_ESTO_NO)) if (!a[k]) l.falla(doc.linea, `Falta el apartado «${nombre}».`);
  if (d.when && (d.from || d.to)) l.falla(d.when.linea, "«Cuándo» va en vez de «Empezó» y «Terminó», no además.");
  if (!d.askBefore !== !d.askNow) l.falla((d.askBefore ?? d.askNow).linea, "«En vez de «Antes»» y «En vez de «Ahora»» van juntos.");
  if (a.pain && !d.area) l.falla(a.pain.linea, `Falta el dato «Tipo de problema»: ${Object.values(AREAS).map((x) => `«${x.es}»`).join(", ")}.`);

  const uno = (k) => (a[k] ? { [k]: l.uno(a[k]) } : {});
  const puntos = (k) => (a[k]?.partes ?? []).map((p) => ({ name: l.titulo(p), text: l.uno(p) }));
  const mes = (k) => (d[k] ? { [k]: l.mes(d[k]) } : {});
  if (a.steps && !(a.steps.partes.length >= 3 && a.steps.partes.length <= 5)) l.falla(a.steps.linea, `«Cómo funciona» va de 3 a 5 pasos, cada uno con su título (### …), y hay ${a.steps.partes.length}.`);
  if (a.choices && !(a.choices.partes.length >= 2 && a.choices.partes.length <= 4)) l.falla(a.choices.linea, `«Decisiones que lo explican» lleva de 2 a 4, cada una con su título (### …), y hay ${a.choices.partes.length}.`);
  if (d.demo && !demos.includes(d.demo.valor)) l.falla(d.demo.linea, `No hay ninguna demo que se llame «${d.demo.valor}». ${l.opciones(d.demo.valor, demos)}`);

  // la web y el repositorio son públicos: de las herramientas de una empresa no se enseña ninguna pantalla
  const place = d.place && l.una(d.place, MADE_AT);
  if (a.shots && ["prophero", "company"].includes(place)) l.falla(a.shots.linea, "Lo hecho en una empresa va sin capturas, aunque sean de ejemplo. Quita el apartado «Capturas».");
  const capturas = (a.shots?.partes ?? []).flatMap((p) => {
    const img = p.trozos.find((t) => t.tipo === "img");
    if (!img) l.falla(p.linea, `A la captura «${p.nombre}» le falta la imagen: arrástrala a la línea de debajo del título.`);
    else if (!preparada(img.texto)) l.duda(img.linea, `La captura «${p.nombre}» la prepara un robot: en un par de minutos la añade a esta misma pull request. Mientras, no sale.`);
    const texto = l.uno({ ...p, trozos: p.trozos.filter((t) => t !== img) });
    const id = preparada(img?.texto);
    return id ? [{ id, name: l.titulo(p), text: texto }] : [];
  });

  const cifras = (a.figures?.trozos ?? []).filter((t) => t.tipo === "li");
  const fuente = l.parejas(a.figures ?? { nombre: "En cifras", linea: 1 }, (a.figures?.trozos ?? []).filter((t) => t.tipo !== "li"));
  const enlaces = a.links ? l.datos(a.links, ENLACES) : {};
  const plan = !!d.planned;
  const herramientas = d.stack ?? d.planned;

  return {
    id,
    name: l.titulo(doc, true),
    ...uno("line"),
    place,
    where: d.where ? l.doble(d.where.valor) : { es: "", en: "" },
    fields: d.fields ? l.varias(d.fields, FIELDS) : [],
    ...(d.leg ? { leg: l.una(d.leg, LEGS) } : {}),
    state: d.state && l.una(d.state, STATES),
    ...(plan ? { plan } : {}),
    ...mes("from"),
    ...mes("to"),
    ...(d.when ? { when: l.doble(d.when.valor) } : {}),
    ...(d.askBefore && d.askNow ? { ask: [l.doble(d.askBefore.valor), l.doble(d.askNow.valor)] } : {}),
    ...(a.pain ? { pain: { area: d.area && l.una(d.area, AREAS), ...l.uno(a.pain) } } : {}),
    ...uno("before"),
    ...uno("now"),
    ...uno("problem"),
    built: a.built ? l.parejas(a.built) : [],
    ...uno("role"),
    steps: puntos("steps"),
    choices: puntos("choices"),
    ...(cifras.length ? { figures: cifras.map((t) => l.cifra(t)).filter(Boolean) } : {}),
    ...(fuente.length ? { source: fuente[0] } : {}),
    ...uno("limits"),
    ...uno("next"),
    // los nombres tal cual: content/projects/index.ts sabe cuáles son herramientas del CV
    stack: (herramientas?.valor ?? "").split(/\s*,\s*/).filter(Boolean),
    ...(Object.keys(enlaces).length
      ? {
          links: Object.entries(enlaces).map(([kind, { valor, linea }]) => {
            const [es, en] = valor.split(/\s+\|\s+/).map((u) => u.replace(/^<|>$/g, ""));
            for (const u of [es, en]) if (u !== undefined && !/^https:\/\/\S+$/.test(u)) l.falla(linea, `«${u}» no es una dirección: empieza por https://`);
            return { kind, url: en ? { es, en } : es };
          }),
        }
      : {}),
    ...(capturas.length ? { shots: capturas } : {}),
    ...uno("figure"),
    ...(d.demo ? { demo: d.demo.valor } : {}),
  };
}

/** El orden: los enlaces de contenido/proyectos/README.md, de arriba abajo. Los de `fuera` se saltan. */
export function orden(archivo, texto, avisos, ids, fuera = []) {
  const l = new Lector(archivo, texto, avisos);
  const lista = l.doc.partes.flatMap(function dentro(p) {
    return [...p.trozos, ...p.partes.flatMap(dentro)];
  });
  const puestos = [];
  for (const t of [...l.doc.trozos, ...lista].filter((t) => t.tipo === "li")) {
    const id = /\]\((?:\.\/)?([a-z0-9-]+)\.md\)/.exec(t.texto)?.[1];
    if (!id || fuera.includes(id)) continue;
    if (!ids.includes(id)) l.falla(t.linea, `La lista nombra ${id}.md, que no está en esta carpeta.`);
    else if (puestos.includes(id)) l.falla(t.linea, `${id}.md está dos veces en la lista.`);
    else puestos.push(id);
  }
  const sueltos = ids.filter((id) => !puestos.includes(id));
  if (sueltos.length) l.duda(1, `${sueltos.map((id) => `${id}.md`).join(" y ")} no ${sueltos.length > 1 ? "están" : "está"} en la lista: ${sueltos.length > 1 ? "salen" : "sale"} al final.`);
  return [...puestos, ...sueltos];
}
