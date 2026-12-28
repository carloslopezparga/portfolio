// contenido/portada.md: las frases de la portada de la v2 (y del CV) que no son de un trabajo, de un proyecto ni del perfil.
import { Lector } from "./leer.mjs";

const VACIO = { es: "", en: "" };
/** Los apartados con varias frases dentro, y cómo se llama cada una */
const DENTRO = {
  facts: { Pagos: "payouts", PropHero: "tools", Eventos: "events", "Matrículas de Honor": "honours" },
  education: { "Matrículas de Honor": "honours", "Matrículas de Honor, al lado del número": "honoursFigure", Intercambio: "exchange", "La universidad": "rank", "El colegio": "school" },
};
const APARTADOS = { "Debajo del titular": "who", "Las cuatro cifras": "facts", Trayectoria: "experience", Formación: "education", "Cómo trabajo": "method", Proyectos: "projects", Contacto: "contact" };

export function portada(archivo, texto, avisos) {
  const l = new Lector(archivo, texto, avisos);
  const a = l.apartados(l.doc, APARTADOS);
  for (const [nombre, k] of Object.entries(APARTADOS)) if (!a[k]) l.falla(l.doc.linea, `Falta el apartado «${nombre}».`);
  const uno = (k) => (a[k] ? l.uno(a[k]) : VACIO);
  const dentro = (k) => {
    const partes = a[k] ? l.apartados(a[k], DENTRO[k]) : {};
    for (const [nombre, x] of Object.entries(DENTRO[k])) if (a[k] && !partes[x]) l.falla(a[k].linea, `Falta «${nombre}» dentro de «${a[k].nombre}».`);
    return Object.fromEntries(Object.values(DENTRO[k]).map((x) => [x, partes[x] ? l.uno(partes[x]) : VACIO]));
  };
  const pasos = a.method?.partes ?? [];
  if (a.method && pasos.length !== 3) l.falla(a.method.linea, `«Cómo trabajo» son tres pasos, cada uno encima de su parte de la figura, y hay ${pasos.length}.`);
  return {
    who: uno("who"),
    facts: dentro("facts"),
    experience: uno("experience"),
    education: dentro("education"),
    method: pasos.map((p) => {
      const d = l.datos(p, { "En una frase": "lead" });
      if (!d.lead) l.falla(p.linea, `Falta el dato «En una frase» en «${p.nombre}».`);
      return { name: l.titulo(p), lead: d.lead ? l.doble(d.lead.valor) : VACIO, text: l.uno(p) };
    }),
    projects: uno("projects"),
    contact: uno("contact"),
  };
}
