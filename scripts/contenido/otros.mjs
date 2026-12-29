// Lo que no son proyectos: las preguntas de entrevista, las notas, las páginas por puesto, «En un minuto» y lo que dicen de Carlos.
import { Lector } from "./leer.mjs";

const PAGINAS = { figures: "cifras", fit: "encaje", lab: "demos", cv: "cv" };
/** Las partes de la portada a las que se puede mandar a alguien */
export const PORTADA = { profile: "perfil", experience: "trayectoria", prophero: "PropHero", lalala: "Grupo Lalala", induforum: "Induforum", classy: "Classy", education: "formación", method: "cómo trabajo", projects: "proyectos", skills: "herramientas", volunteering: "voluntariado", notes: "notas", contact: "contacto" };

/** «proyecto weekly-report, portada trayectoria»: a dónde lleva algo. */
function lugares(l, d, { proyectos, notas, fuera }) {
  return d.valor
    .split(/\s*,\s*/)
    .filter(Boolean)
    .flatMap((x) => {
      const [, que, cual] = /^(\S+)\s+(.+)$/.exec(x) ?? [];
      const uno = { ...d, valor: cual ?? "" };
      if (que === "proyecto" || que === "nota") {
        if (l.quitado(cual, d.linea, que === "nota" ? fuera.notas : fuera.proyectos)) return [];
        const lista = que === "nota" ? notas : proyectos;
        if (!lista.includes(cual)) l.falla(d.linea, `No hay ${que === "nota" ? "ninguna nota" : "ningún proyecto"} «${cual}». ${l.opciones(cual, lista)}`);
        return { [que === "nota" ? "note" : "work"]: cual };
      }
      if (que === "página") return { page: l.una(uno, PAGINAS) };
      if (que === "portada") return { home: l.una(uno, PORTADA) };
      l.falla(d.linea, `No entiendo «${x}» en «${d.clave}». Se escribe así: proyecto weekly-report, nota agent, página cifras o portada trayectoria.`);
      return {};
    });
}
const lista = (d) => (d ? d.valor.split(/\s*,\s*/).filter(Boolean) : []);
const direccion = (l, d, x) => {
  if (!d) l.falla(x.linea, `Falta el dato «Dirección» en «${x.nombre}».`);
  const slug = d ? l.doble(d.valor) : { es: "", en: "" };
  for (const s of Object.values(slug)) if (d && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) l.falla(d.linea, `«${s}» no sirve de dirección: solo minúsculas, números y guiones.`);
  return slug;
};
const falta = (l, x, d, nombres) => {
  for (const [k, nombre] of Object.entries(nombres)) if (!d[k]) l.falla(x.linea, `Falta el dato «${nombre}» en «${x.nombre}».`);
};

/** contenido/preguntas.md: cada pregunta, un apartado. Lo de antes de la primera es para quien edita. */
export function preguntas(archivo, texto, avisos, saben) {
  const l = new Lector(archivo, texto, avisos);
  return l.doc.partes.map((p) => {
    const d = l.datos(p, { Dirección: "id", "En una línea": "short", "Se ve en": "see" });
    falta(l, p, d, { id: "Dirección", short: "En una línea", see: "Se ve en" });
    return { id: direccion(l, d.id, p).es, q: l.titulo(p), short: d.short ? l.doble(d.short.valor) : { es: "", en: "" }, a: l.parejas(p), see: d.see ? lugares(l, d.see, saben) : [] };
  });
}

/** contenido/notas/<id>.md. Sin su proyecto no hay nota: null. La figura puede ser la de uno que ya no está. */
export function nota(archivo, id, texto, avisos, { proyectos, demos, fuera }) {
  const l = new Lector(archivo, texto, avisos);
  const { doc } = l;
  const d = l.datos(doc, { Dirección: "slug", "En una frase": "line", Fecha: "date", Proyecto: "work", Figura: "figure" });
  falta(l, doc, d, { line: "En una frase", date: "Fecha", work: "Proyecto" });
  if (d.work && fuera.proyectos.includes(d.work.valor)) {
    l.duda(d.work.linea, `Esta nota va sobre «${d.work.valor}», que ya no está en la web: tampoco sale ella.`);
    return null;
  }
  for (const k of ["work", "figure"]) if (d[k] && ![...proyectos, ...fuera.proyectos].includes(d[k].valor)) l.falla(d[k].linea, `No hay ningún proyecto «${d[k].valor}». ${l.opciones(d[k].valor, proyectos)}`);
  const trozo = (p, title) => {
    const pieza = p.trozos.find((t) => t.tipo === "li");
    const demo = pieza && /^\**Demo:\**\s*(\S+)$/.exec(pieza.texto)?.[1];
    if (pieza && !demos.includes(demo)) l.falla(pieza.linea, `No hay ninguna demo que se llame «${demo ?? pieza.texto}». ${l.opciones(demo ?? pieza.texto, demos)}`);
    return { ...(title ? { title } : {}), text: l.parejas(p, p.trozos.filter((t) => t !== pieza)), ...(demo ? { demo } : {}) };
  };
  return {
    id,
    slug: direccion(l, d.slug, doc),
    title: l.titulo(doc),
    line: d.line ? l.doble(d.line.valor) : { es: "", en: "" },
    date: d.date && l.mes(d.date),
    work: d.work?.valor,
    ...(d.figure ? { figure: d.figure.valor } : {}),
    parts: [...(doc.trozos.length ? [trozo(doc)] : []), ...doc.partes.map((p) => trozo(p, l.titulo(p)))],
  };
}

/** contenido/puestos/<id>.md. Las cifras se nombran por su rótulo: `fichas` dice cuál es. Si ninguna de sus pruebas sigue en la web, null. */
export function puesto(archivo, id, texto, avisos, { proyectos, notas, fichas, fuera }) {
  const l = new Lector(archivo, texto, avisos);
  const { doc } = l;
  const d = l.datos(doc, { Dirección: "slug", "En la lista": "line", "Se anuncia como": "jobs", Figura: "stop", "Con qué": "stack", Notas: "read", "Más proyectos": "more" });
  const a = l.apartados(doc, { "Bajo el título": "lead", "La figura": "figure", Pruebas: "proof", "Qué más lo respalda": "back" });
  falta(l, doc, d, { line: "En la lista", jobs: "Se anuncia como", stop: "Figura", stack: "Con qué", more: "Más proyectos" });
  for (const [k, nombre] of Object.entries({ lead: "Bajo el título", proof: "Pruebas", back: "Qué más lo respalda" })) if (!a[k]) l.falla(doc.linea, `Falta el apartado «${nombre}».`);
  const hay = (x, linea, opciones, que) => {
    if (!opciones.includes(x)) l.falla(linea, `No hay ${que} «${x}». ${l.opciones(x, opciones)}`);
    return x;
  };
  if (a.proof?.partes.length && a.proof.partes.every((p) => fuera.proyectos.includes(p.nombre))) {
    l.duda(a.proof.linea, "Ninguna de sus pruebas sigue en la web: esta página tampoco sale.");
    return null;
  }
  return {
    id,
    slug: direccion(l, d.slug, doc),
    name: l.titulo(doc),
    line: d.line ? l.doble(d.line.valor) : { es: "", en: "" },
    lead: a.lead ? l.uno(a.lead) : { es: "", en: "" },
    jobs: d.jobs ? l.doble(d.jobs.valor) : { es: "", en: "" },
    stop: d.stop?.valor,
    ...(a.figure ? { figure: l.uno(a.figure) } : {}),
    proof: (a.proof?.partes ?? []).flatMap((p) => {
      if (l.quitado(p.nombre, p.linea, fuera.proyectos)) return [];
      const x = l.datos(p, { Cifra: "figure", Captura: "shot" });
      const work = hay(p.nombre, p.linea, proyectos, "ningún proyecto");
      const cifras = (fichas[work]?.figures ?? []).map((f) => f.label.es);
      const capturas = (fichas[work]?.shots ?? []).map((s) => s.id);
      return { work, ...(x.figure ? { figure: cifras.indexOf(hay(x.figure.valor.replaceAll(" %", "\u00a0%"), x.figure.linea, cifras, `en ${work} ninguna cifra`)) } : {}), ...(x.shot ? { shot: hay(x.shot.valor, x.shot.linea, capturas, `en ${work} ninguna captura`) } : {}), text: l.uno(p) };
    }),
    back: (a.back?.partes ?? []).filter((p) => !l.quitado(p.nombre, p.linea, fuera.proyectos)).map((p) => ({ text: l.uno(p), at: proyectos.includes(p.nombre) ? p.nombre : l.una({ clave: "Qué más lo respalda", valor: p.nombre, linea: p.linea }, PORTADA) })),
    stack: lista(d.stack),
    ...(d.read ? { read: lista(d.read).filter((x) => !l.quitado(x, d.read.linea, fuera.notas)).map((x) => hay(x, d.read.linea, notas, "ninguna nota")) } : {}),
    more: lista(d.more).filter((x) => !l.quitado(x, d.more.linea, fuera.proyectos)).map((x) => hay(x, d.more.linea, proyectos, "ningún proyecto")),
  };
}

/** contenido/minuto.md: cada escena, un apartado, en su orden. La que lleva a un proyecto que ya no está habla de él: tampoco sale. */
export function minuto(archivo, texto, avisos, { proyectos, fuera }) {
  const l = new Lector(archivo, texto, avisos);
  return l.doc.partes.flatMap((p) => {
    const d = l.datos(p, { Figura: "stop", "Lleva a": "to", Botón: "label" });
    falta(l, p, d, { stop: "Figura" });
    const a = d.to && lugares(l, d.to, { proyectos, notas: [], fuera })[0];
    if (d.to && !a) return [];
    if (a?.home && !d.label) l.falla(p.linea, `A la escena «${p.nombre}» le falta «Botón»: qué pone en el que lleva a la portada.`);
    return { stop: d.stop?.valor, ...(a?.work ? { work: a.work } : {}), ...(a?.home ? { part: { id: a.home, label: l.doble(d.label?.valor ?? "") } } : {}), title: l.titulo(p), text: l.uno(p) };
  });
}

/** contenido/citas.md: cada persona, un apartado con su nombre. */
export function citas(archivo, texto, avisos) {
  const l = new Lector(archivo, texto, avisos);
  return l.doc.partes.map((p) => {
    const d = l.datos(p, { Puesto: "role", "La dijo en": "said", Enlace: "url" });
    falta(l, p, d, { role: "Puesto", said: "La dijo en" });
    if (d.url && !/^https:\/\//.test(d.url.valor)) l.falla(d.url.linea, `«${d.url.valor}» no es una dirección: empieza por https://`);
    return { text: l.uno(p), said: d.said && l.una(d.said, { es: "español", en: "inglés" }), who: p.nombre, role: d.role ? l.doble(d.role.valor) : { es: "", en: "" }, ...(d.url ? { url: d.url.valor } : {}) };
  });
}
