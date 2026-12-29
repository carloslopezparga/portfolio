import { preguntas } from "./generado/preguntas";
import type { L } from "./types";

/**
 * Lo que alguien preguntaría en una entrevista, contestado en primera persona. Los textos están en contenido/preguntas.md, con las
 * reglas de la casa. El agente usa los mismos: con la IA apagada contesta con `short` y manda aquí.
 */
export interface Question {
  /** su dirección: /es/v2/preguntas#errores */
  id: string;
  q: L;
  /** la respuesta en una línea, para quien solo mira el índice */
  short: L;
  a: L[];
  /** dónde se ve: un proyecto, una nota, una página suelta o una parte de la portada */
  see: ({ work: string } | { note: string } | { page: "figures" | "fit" | "lab" | "cv" } | { home: string; label: L })[];
  /** cómo la preguntaría alguien al agente: sin tildes y en minúsculas */
  ask: RegExp;
}
/** Como sale de contenido/ */
export type RawQuestion = Omit<Question, "ask" | "see"> & { see: ({ work: string } | { note: string } | { page: "figures" | "fit" | "lab" | "cv" } | { home: string })[] };

/** Cómo se llaman las partes de la portada cuando una respuesta manda a ellas. */
const AT_HOME: Record<string, L> = {
  experience: { es: "Trayectoria", en: "Experience" },
  education: { es: "Formación", en: "Education" },
  method: { es: "Cómo trabajo", en: "How I work" },
  projects: { es: "Los proyectos, con su estado", en: "The projects, with their status" },
  skills: { es: "Herramientas", en: "Tools" },
  volunteering: { es: "Voluntariado", en: "Volunteering" },
  contact: { es: "Contacto", en: "Contact" },
};
/** Con qué palabras la haría alguien al agente. Una pregunta nueva sin línea aquí se reconoce solo tal como está escrita. */
const ASK: Record<string, RegExp> = {
  camino: /como (has|ha) llegado|(su|tu) historia|(su|tu) trayectoria|how did (you|he) get|(your|his) (story|background)|\bpath\b/,
  ia: /(programa|codigo|escribe|\bcode\b|\bwrites?\b|coding).*(\bia\b|\bai\b|claude|agente|agent)|(\bia\b|\bai\b|claude|agente|agent).*(programa|codigo|escribe|\bcode\b|\bwrites?\b|coding)/,
  errores: /equivoca|errores|\berror\b|fallo suyo|fracas|mistake|\bfail(ed|ure|ures)?\b|got (it )?wrong/,
  equipo: /no (es|son|sea|sean) tecnic|non-?technical|not technical|usuarios de negocio|business users/,
  relevo: /si (un dia )?(no estas?|se va|te vas|falta)|quien (lo |las? )?mantiene|mantenimiento|maintain|if (he|you) leaves?|handover plan|\bmanuales?\b|\bmanuals?\b/,
  dirigir: /(has|ha) (dirigido|liderado|gestionado|coordinado|tenido .*a (tu|su) cargo)|(dirigir|liderar|gestionar) (a )?(un |equipos?|gente|personas)|liderazgo|leadership|(have|has) (you|he) (ever )?(led|managed)|(led|lead|leading|managed|managing) (a team|people|teams)/,
  prueba: /como (sabes?|mides?|compruebas?|demuestras?) (si|que)\b|ha funcionado|how (do|does) (you|he) (know|measure|prove) (if|that|whether)/,
  falta: /no sabes? hacer|(punto|puntos) (debil|debiles|flojo|flojos)|debilidad|weakness|(que|what) (le|te) falta|can'?t (he|you) do|not good at|a mejorar|to improve/,
  ritmo: /tantos proyectos|tan (poco tiempo|rapido)|so many projects|so (fast|quickly)/,
  capturas: /captura|pantallazo|screenshot|confidencial|confidential/,
  cuando: /(?!)/, // nunca: la contesta ya la preparada de la disponibilidad
  fuera: /fuera del trabajo|tiempo libre|aficion|hobb(y|ies)|free time|outside work|\bbateria\b|\bdrums?\b|\bdj\b|\bgolf\b/,
};
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const literal = (q: L) => new RegExp([q.es, q.en].map(plain).join("|"));

export const questions: Question[] = preguntas.map((x) => ({
  ...x,
  see: x.see.map((s) => ("home" in s ? { ...s, label: AT_HOME[s.home] ?? { es: "La portada", en: "The home page" } } : s)),
  ask: ASK[x.id] ?? literal(x.q),
}));

export const interview = {
  name: { es: "Preguntas de entrevista", en: "Interview questions" },
  title: { es: "Lo que me preguntarías en una entrevista", en: "What you would ask me in an interview" },
  line: { es: "{n} preguntas, contestadas con lo que hay en esta web.", en: "{n} questions, answered with what is on this site." },
  index: { es: "En una línea", en: "In one line" },
  see: { es: "Se ve en", en: "You can see it in" },
  more: { es: "¿Falta la tuya?", en: "Is yours missing?" },
  moreText: { es: "Pregúntasela al agente, que contesta con los datos de esta web. O escríbeme, que contesto yo.", en: "Ask the agent, which answers with the data on this site. Or write to me, and I will." },
  subject: { es: "Una pregunta", en: "A question" },
  /** con la IA apagada, el agente contesta con la respuesta corta y manda a la entera */
  says: { es: "Carlos lo contesta así: «{x}»", en: "This is how Carlos answers it: “{x}”" },
  whole: { es: "La respuesta entera", en: "The full answer" },
} satisfies Record<string, L>;
