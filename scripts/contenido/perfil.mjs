// Quién es Carlos: contenido/perfil.md, trabajos.md, estudios.md y voluntariado.md.
import { Lector } from "./leer.mjs";

const VACIO = { es: "", en: "" };
const esCifra = (t) => t.tipo === "li" && /^\*\*[^\p{L}*]*\d/u.test(t.texto);
/** Quita de un apartado sus cifras (- **~400** eventos al año | …) y las devuelve leídas. */
function cifras(l, p) {
  const suyas = p.trozos.filter(esCifra);
  p.trozos = p.trozos.filter((t) => !esCifra(t));
  return suyas.map((t) => l.cifra(t)).filter(Boolean);
}
const falta = (l, x, d, nombres) => {
  for (const [k, nombre] of Object.entries(nombres)) if (!d[k]) l.falla(x.linea, `Falta el dato «${nombre}» en «${x.nombre}».`);
};
/** El nombre con el que lo conoce el código. Uno nuevo necesita su logo y su color, y eso no es un texto. */
function interno(l, d, p, conoce, que) {
  if (!d.id) {
    l.falla(p.linea, `Falta el dato «Nombre interno» en «${p.nombre}».`);
    return "";
  }
  if (!conoce.includes(d.id.valor)) l.falla(d.id.linea, `«${d.id.valor}» es ${que} que la web no conoce todavía: necesita su logo y su color en content/profile.ts. Pídeselo a Claude con el texto ya escrito. ${l.opciones(d.id.valor, conoce)}`);
  return d.id.valor;
}
const doble = (l, d) => (d ? l.doble(d.valor) : VACIO);
const lista = (l, d, corte) => (d ? { es: l.doble(d.valor).es.split(corte).map((x) => x.trim()), en: l.doble(d.valor).en.split(corte).map((x) => x.trim()) } : { es: [], en: [] });

export function perfil(archivo, texto, avisos) {
  const l = new Lector(archivo, texto, avisos);
  const { doc } = l;
  const intro = doc.trozos.findIndex((t) => t.tipo === "li");
  doc.trozos = intro < 0 ? [] : doc.trozos.slice(intro);
  const d = l.datos(doc, { Correo: "email", LinkedIn: "linkedin", GitHub: "github", "Vive en": "location", Busco: "wants" });
  falta(l, doc, d, { email: "Correo", linkedin: "LinkedIn", github: "GitHub", location: "Vive en", wants: "Busco" });
  if (d.email && !/^\S+@\S+\.\S+$/.test(d.email.valor)) l.falla(d.email.linea, `«${d.email.valor}» no parece un correo.`);
  for (const k of ["linkedin", "github"]) if (d[k] && !/^https:\/\/\S+$/.test(d[k].valor)) l.falla(d[k].linea, `«${d[k].valor}» no es una dirección: empieza por https://`);
  const TEXTOS = { Titular: "tagline", Resumen: "summary", Perfil: "lead", Disponibilidad: "now", "Disponibilidad en la versión anterior": "availability", "Fuera del trabajo": "off" };
  const a = l.apartados(doc, { ...TEXTOS, Idiomas: "languages" });
  for (const [nombre, k] of Object.entries({ ...TEXTOS, Idiomas: "languages" })) if (!a[k]) l.falla(doc.linea, `Falta el apartado «${nombre}».`);
  const IDIOMAS = { es: "Español", en: "Inglés", fr: "Francés", pt: "Portugués", it: "Italiano", de: "Alemán", zh: "Chino", ca: "Catalán" };
  return {
    name: doc.nombre,
    email: d.email?.valor ?? "",
    links: { linkedin: d.linkedin?.valor ?? "", github: d.github?.valor ?? "" },
    location: doble(l, d.location),
    wants: doble(l, d.wants),
    ...Object.fromEntries(Object.values(TEXTOS).map((k) => [k, a[k] ? l.uno(a[k]) : VACIO])),
    languages: (a.languages?.partes ?? []).map((p) => {
      const x = l.datos(p, { Nivel: "level" });
      falta(l, p, x, { level: "Nivel" });
      return { id: l.una({ clave: "Idiomas", valor: p.nombre, linea: p.linea }, IDIOMAS), name: l.titulo(p), level: doble(l, x.level) };
    }),
  };
}

/** Cada trabajo, un apartado. El primer párrafo es el resumen; los demás, los puntos. */
export function trabajos(archivo, texto, avisos, { trabajos: conoce, demos = [] }) {
  const l = new Lector(archivo, texto, avisos);
  return l.doc.partes.map((p) => {
    const metrics = cifras(l, p);
    const d = l.datos(p, { "Nombre interno": "id", Puesto: "role", "Qué es": "context", Dónde: "location", Cómo: "mode", Empezó: "start", Terminó: "end", Demo: "demo", Figura: "figure" });
    if (d.demo && !demos.includes(d.demo.valor)) l.falla(d.demo.linea, `No hay ninguna demo que se llame «${d.demo.valor}». ${l.opciones(d.demo.valor, demos)}`);
    falta(l, p, d, { role: "Puesto", location: "Dónde", start: "Empezó" });
    const [summary = VACIO, ...bullets] = l.parejas(p);
    if (!bullets.length) l.falla(p.linea, `«${p.nombre}» necesita al menos dos párrafos: el resumen y un punto.`);
    return {
      id: interno(l, d, p, conoce, "un trabajo"),
      company: p.nombre,
      role: doble(l, d.role),
      ...(d.context ? { context: doble(l, d.context) } : {}),
      location: doble(l, d.location),
      ...(d.mode ? { mode: doble(l, d.mode) } : {}),
      start: d.start && l.mes(d.start),
      end: d.end ? l.mes(d.end) : null,
      summary,
      bullets,
      ...(metrics.length ? { metrics } : {}),
      ...(d.demo ? { demo: d.demo.valor } : {}),
      ...(d.figure ? { figure: doble(l, d.figure) } : {}),
    };
  });
}

export function estudios(archivo, texto, avisos, { centros, cursos }) {
  const l = new Lector(archivo, texto, avisos);
  const a = l.apartados(l.doc, { "Dónde estudio y dónde estudié": "schools", Cursos: "courses", Intercambio: "away", Después: "after" });
  for (const [k, nombre] of Object.entries({ schools: "Dónde estudio y dónde estudié", courses: "Cursos", away: "Intercambio", after: "Después" })) if (!a[k]) l.falla(l.doc.linea, `Falta el apartado «${nombre}».`);
  const education = (a.schools?.partes ?? []).map((p) => {
    const d = l.datos(p, { "Nombre interno": "id", "En corto": "short", Título: "degree", Empezó: "start", Terminó: "end", Termina: "end", Menciones: "chips", Asignaturas: "coursework" });
    falta(l, p, d, { short: "En corto", degree: "Título", end: "Terminó" });
    const chips = lista(l, d.chips, ";");
    if (chips.es.length !== chips.en.length) l.falla(d.chips.linea, `En «Menciones» hay ${chips.es.length} en español y ${chips.en.length} en inglés. Van separadas por punto y coma.`);
    const coursework = lista(l, d.coursework, ",");
    if (coursework.es.length !== coursework.en.length) l.falla(d.coursework.linea, `En «Asignaturas» hay ${coursework.es.length} en español y ${coursework.en.length} en inglés.`);
    const notes = p.partes.map((n) => {
      const x = l.datos(n, { "Nombre interno": "id" });
      falta(l, n, x, { id: "Nombre interno" });
      return { id: x.id?.valor ?? "", label: l.titulo(n), detail: l.uno(n) };
    });
    return {
      id: interno(l, d, p, centros, "un centro"),
      institution: l.titulo(p, true),
      short: d.short?.valor ?? "",
      degree: doble(l, d.degree),
      start: d.start ? l.mes(d.start) : null,
      end: d.end && l.mes(d.end),
      chips: chips.es.map((es, i) => ({ label: { es, en: chips.en[i] ?? es } })),
      ...(notes.length ? { notes } : {}),
      ...(d.coursework ? { coursework } : {}),
    };
  });
  const courses = (a.courses?.partes ?? []).map((p) => {
    const d = l.datos(p, { "Nombre interno": "id", De: "provider", Fecha: "date" });
    falta(l, p, d, { provider: "De", date: "Fecha" });
    return { id: interno(l, d, p, cursos, "un curso"), name: p.nombre, provider: d.provider?.valor ?? "", detail: l.uno(p), date: d.date && l.mes(d.date) };
  });
  const away = a.away ? l.datos(a.away, { Dónde: "destination", Empieza: "start", Termina: "end" }) : {};
  const after = a.after ? l.datos(a.after, { "Trabajo de Fin de Grado": "thesis", "A tiempo completo desde": "fullTime", Graduación: "graduation" }) : {};
  if (a.away) falta(l, a.away, away, { destination: "Dónde", start: "Empieza", end: "Termina" });
  if (a.after) falta(l, a.after, after, { thesis: "Trabajo de Fin de Grado", fullTime: "A tiempo completo desde", graduation: "Graduación" });
  const mes = (d) => d && l.mes(d);
  return { education, courses, future: { erasmus: { start: mes(away.start), end: mes(away.end), destination: doble(l, away.destination) }, thesis: doble(l, after.thesis), fullTime: mes(after.fullTime), graduation: mes(after.graduation) } };
}

export function voluntariado(archivo, texto, avisos) {
  const l = new Lector(archivo, texto, avisos);
  return l.doc.partes.map((p) => {
    const [metric] = cifras(l, p);
    const d = l.datos(p, { "Nombre interno": "id", Empezó: "start", Terminó: "end" });
    falta(l, p, d, { id: "Nombre interno" });
    return { id: d.id?.valor ?? "", title: l.titulo(p, true), description: l.uno(p), ...(metric ? { metric } : {}), ...(d.start ? { start: l.mes(d.start) } : {}), ...(d.end ? { end: l.mes(d.end) } : {}) };
  });
}
