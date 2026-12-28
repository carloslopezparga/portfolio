/**
 * Las palabras con las que se dice en qué punto está un proyecto, de qué va y dónde entra. Se leen en la web y son también las que
 * se escriben en contenido/ («- Estado: en validación»). Cambiar una aquí la cambia en la web; en los textos hay que escribirla
 * igual. Es JavaScript, y no TypeScript, porque también lo lee scripts/contenido, que corre antes de compilar.
 */

/** @type {Record<import("./projects/types").State, { es: string, en: string }>} */
export const STATES = {
  live: { es: "En producción", en: "In production" },
  review: { es: "En validación", en: "Being validated" },
  ready: { es: "Listo para activar", en: "Ready to switch on" },
  open: { es: "Publicado", en: "Published" },
  building: { es: "En construcción", en: "In progress" },
  research: { es: "En investigación", en: "Research" },
  prototype: { es: "Prototipo", en: "Prototype" },
  done: { es: "Terminado", en: "Completed" },
};

/** @type {Record<import("./projects/types").Field, { es: string, en: string }>} */
export const FIELDS = {
  ai: { es: "IA", en: "AI" },
  automation: { es: "Automatización", en: "Automation" },
  data: { es: "Datos", en: "Data" },
  web: { es: "Web y 3D", en: "Web and 3D" },
  engineering: { es: "Ingeniería", en: "Engineering" },
};

/** El problema que resuelve: los grupos de la página de los problemas. @type {Record<import("./projects/types").Area, { es: string, en: string }>} */
export const AREAS = {
  repeat: { es: "Trabajo que se repite", en: "Work that keeps coming back" },
  money: { es: "Cuentas y pagos", en: "Sums and payments" },
  track: { es: "Saber cómo va", en: "Knowing where things stand" },
  explain: { es: "Que se entienda", en: "Getting it across" },
  decide: { es: "Decidir con números", en: "Deciding with numbers" },
};

/** En qué parte del trabajo entra, en la página de su etapa. @type {Record<import("./projects/types").Leg, { es: string, en: string }>} */
export const LEGS = {
  find: { es: "Captar", en: "Finding partners" },
  renovate: { es: "Reformar", en: "Renovating" },
  sell: { es: "Vender", en: "Selling" },
  collect: { es: "Facturar y cobrar", en: "Billing and collecting" },
  run: { es: "Dirigir", en: "Running the business" },
  plant: { es: "Diseñar una planta", en: "Designing a plant" },
  research: { es: "Investigar", en: "Research" },
  part: { es: "Fabricar una pieza", en: "Making a part" },
};

/** Dónde se hizo. Solo en contenido/: lo que se lee en la web es «Dónde». @type {Record<import("./projects/types").Place, string>} */
export const MADE_AT = { prophero: "PropHero", company: "Otra empresa", own: "Por mi cuenta", university: "La universidad" };
