import type { DemoId } from "./projects/types";
import type { L } from "./types";

/**
 * El título de cada pieza interactiva (components/v2/demos), en el orden en que salen en la página que las junta: /es/v2/probar.
 * De qué proyecto, nota o trabajo es cada una lo dicen sus textos («Demo»).
 */
export const pieces: Record<DemoId, L> = {
  plant: { es: "¿Sale a cuenta la planta?", en: "Does the plant pay off?" },
  guard: { es: "Intenta colarle un dato", en: "Try to sneak a fact past it" },
  beads: { es: "Pídeles una palabra", en: "Ask them for a word" },
  probability: { es: "Ponle precio a un mercado", en: "Put a price on a market" },
  report: { es: "Una semana en el informe", en: "One week in the report" },
  ranking: { es: "Cambia lo que importa", en: "Change what matters" },
  brief: { es: "De siete asuntos a tres", en: "From seven items to three" },
  funnel: { es: "Dónde se atasca", en: "Where it gets stuck" },
  match: { es: "Dos hojas, las mismas facturas", en: "Two sheets, the same invoices" },
  arbitrage: { es: "Busca el hueco", en: "Find the gap" },
  rules: { es: "La misma venta, dos contratos", en: "The same sale, two contracts" },
  readiness: { es: "¿Llega a su fecha?", en: "Will it make its date?" },
  queue: { es: "¿Quién lleva demasiado esperando?", en: "Who has been waiting too long?" },
  days: { es: "Sesenta días, contados de dos maneras", en: "Sixty days, counted two ways" },
  control: { es: "Cambia una cifra y mira si cuadra", en: "Change a figure and see if it adds up" },
  gate: { es: "Intenta firmar", en: "Try to sign" },
  evolve: { es: "Una generación detrás de otra", en: "One generation after another" },
  noise: { es: "Del ruido a la imagen", en: "From noise to image" },
  classify: { es: "Lo que ve la primera capa", en: "What the first layer sees" },
  cutting: { es: "A qué velocidad se corta", en: "How fast to cut" },
  margin: { es: "¿Desde cuánta gente gana un evento?", en: "How many people before an event pays off?" },
  reach: { es: "¿A cuántas empresas hay que escribir?", en: "How many companies do you have to write to?" },
  byhand: { es: "¿Cuánto cuesta hacerlo a mano?", en: "What does doing it by hand cost?" },
  formats: { es: "Siete formatos, el mismo código", en: "Seven formats, the same code" },
  digest: { es: "Diez correos, un vistazo", en: "Ten emails, one glance" },
  events: { es: "¿Quién te espera?", en: "Who is waiting for you?" },
  edge: { es: "Tres reglas, antes y después", en: "Three rules, before and after" },
  paths: { es: "¿Qué pasa si…?", en: "What happens if…?" },
  merge: { es: "¿Entra o no entra?", en: "Does it go in?" },
  stall: { es: "Lo que cambió, medido", en: "What changed, measured" },
};
