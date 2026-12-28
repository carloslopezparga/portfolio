import { STATES, type Work, works } from "./projects";
import type { Area } from "./projects/types";
import type { L } from "./types";

/**
 * Los proyectos, por el problema que resuelven. La frase de cada uno está en su ficha (`pain`), en boca de quien lo tiene, y sin
 * ella no sale. Aquí van los grupos, en el orden en que se leen, y los rótulos de la página: /es/v2/problemas y /v2/problems.
 */
export const AREAS: Record<Area, L> = {
  repeat: { es: "Trabajo que se repite", en: "Work that keeps coming back" },
  money: { es: "Cuentas y pagos", en: "Sums and payments" },
  track: { es: "Saber cómo va", en: "Knowing where things stand" },
  explain: { es: "Que se entienda", en: "Getting it across" },
  decide: { es: "Decidir con números", en: "Deciding with numbers" },
};

type Solved = Work & { pain: NonNullable<Work["pain"]> };
export const solved = works.filter((w): w is Solved => !!w.pain);
export const byArea = (Object.keys(AREAS) as Area[]).map((id) => ({ id, name: AREAS[id], works: solved.filter((w) => w.pain.area === id) })).filter((g) => g.works.length);
export const stateOf = (w: Work, lang: "en" | "es") => STATES[w.state][lang];

export const problems = {
  title: { es: "¿Cuál de estos problemas tienes?", en: "Which of these problems do you have?" },
  /** {n}: cuántos hay */
  line: { es: "{n} que me he encontrado y lo que construí para cada uno. Marca los que te suenen.", en: "{n} I have come across, and what I built for each. Tick the ones that sound familiar." },
  /** en el pie y en el menú */
  name: { es: "Proyectos por problema", en: "Projects by problem" },
  /** desde «Detecto», en la portada */
  short: { es: "Los proyectos, por el problema que resuelven", en: "The projects, by the problem they solve" },
  try: { es: "Probarlo", en: "Try it" },
  hint: { es: "Marca los que te suenen y podrás escribirme con ellos o llevarte sus fichas en un PDF.", en: "Tick the ones that sound familiar, then write to me with them or take their sheets as a PDF." },
  one: { es: "Te suena 1", en: "1 sounds familiar" },
  many: { es: "Te suenan {n}", en: "{n} sound familiar" },
  write: { es: "Escríbeme con esto", en: "Write to me with this" },
  sheets: { es: "Sus fichas, en PDF", en: "Their sheets, as a PDF" },
  clear: { es: "Borrar", en: "Clear" },
  subject: { es: "Un problema que tenemos", en: "A problem we have" },
  /** el correo que se abre; {x}: los marcados, uno por línea */
  body: { es: "Hola, Carlos:\n\nEn nuestro equipo pasa esto:\n\n{x}\n\n", en: "Hi Carlos,\n\nThis is what happens in our team:\n\n{x}\n\n" },
  more: { es: "¿No está el tuyo?", en: "Is yours not here?" },
  moreText: {
    es: "Si se repite y alguien lo hace a mano, me interesa. Calcula antes cuántas horas se lleva al año: con ese número se decide si merece la pena.",
    en: "If it keeps coming back and someone does it by hand, I want to hear about it. Work out first how many hours a year it takes: that number tells you whether it is worth fixing.",
  },
  hours: { es: "Calcular las horas", en: "Work out the hours" },
} satisfies Record<string, L>;
