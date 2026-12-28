import type { Work } from "./types";

export const office3d: Work = {
  id: "office-3d",
  name: { es: "Oficina 3D", en: "3D Office" },
  line: { es: "Una oficina en miniatura que enseña en directo qué hace cada agente de programación.", en: "A miniature office that shows, live, what each coding agent is doing." },
  place: "own",
  where: { es: "Proyecto propio", en: "Own project" },
  fields: ["web", "ai"],
  state: "building",
  from: "2026-12",
  pain: { area: "track", es: "Tenemos varios agentes de IA en marcha y no vemos cuál está parado.", en: "We have several AI agents running and cannot see which one is stuck." },
  before: { es: "Varias sesiones de agentes abiertas, y ninguna forma de ver cuál te espera.", en: "Several agent sessions open, and no way to see which one is waiting for you." },
  now: { es: "Una mirada: quién trabaja, en qué, y quién necesita una respuesta.", en: "One look: who is working, on what, and who needs an answer." },
  problem: {
    es: "Trabajo con varios agentes de IA a la vez. Lo caro no es que uno tarde, sino que se quede parado esperando un permiso que nadie ha visto.",
    en: "I work with several AI agents at once. The expensive part is not one being slow, but one sitting idle, waiting for a permission nobody saw.",
  },
  built: [
    {
      es: "Está diseñada así: un pequeño programa recoge lo que avisa cada sesión, lo limpia y lo manda a una escena 3D en el navegador. Cada proyecto es una mesa y cada agente, un personaje que lee, escribe, prueba o levanta la mano.",
      en: "The design: a small program collects what each session reports, cleans it and sends it to a 3D scene in the browser. Every project is a desk and every agent a character that reads, writes, tests or raises its hand.",
    },
  ],
  steps: [
    { name: { es: "El agente avisa", en: "The agent reports" }, text: { es: "Claude Code lanza un aviso en cada cosa que hace.", en: "Claude Code fires an event for everything it does." } },
    { name: { es: "Se limpia", en: "It gets cleaned" }, text: { es: "Se queda el nombre de la acción; se tira todo lo demás.", en: "The name of the action stays; everything else is dropped." } },
    { name: { es: "Se dibuja", en: "It gets drawn" }, text: { es: "La mesa de ese proyecto cambia en el momento.", en: "That project's desk changes on the spot." } },
  ],
  choices: [
    {
      name: { es: "Lo que me espera, primero", en: "What is waiting for me comes first" },
      text: { es: "De todos los estados, el que de verdad para el trabajo es «necesito tu permiso». Es el que más se ve.", en: "Of all the states, the one that really stops the work is “I need your permission”. It is the most visible one." },
    },
    {
      name: { es: "Nada sale del ordenador", en: "Nothing leaves the computer" },
      text: { es: "Ni el código, ni las órdenes, ni los mensajes: solo qué tipo de cosa está pasando.", en: "No code, no commands, no messages: only what kind of thing is happening." },
    },
  ],
  limits: { es: "Está a medio construir y solo funciona en mi ordenador.", en: "It is half built and only runs on my computer." },
  stack: [{ label: "React Three Fiber" }, { label: "three.js" }, { label: "Vite" }, { label: "GSAP" }, { label: "Node.js" }, "claude-code"],
  demo: "events",
  figure: { es: "La maqueta de la oficina: una mesa por proyecto.", en: "The model of the office: one desk per project." },
};
